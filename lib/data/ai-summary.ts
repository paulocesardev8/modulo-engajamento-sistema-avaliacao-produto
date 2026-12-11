import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { feedbackSummaryAgent } from "@/lib/ai/feedback-summary-agent";
import { listFeedbacks } from "@/lib/data/feedbacks";

/** Tag do resumo de IA de um produto; invalidada a cada nova avaliação. */
export const aiSummaryTag = (productId: string) =>
	`product-ai-summary:${productId}`;

/** Limites do que vai para o modelo (custo e tamanho do prompt). */
const MAX_FEEDBACKS = 150;
const MAX_COMMENT_CHARS = 600;

export type AiSummary =
	| { status: "ready"; text: string; basedOn: number }
	| { status: "empty" }
	| { status: "unavailable" };

/**
 * Resumo gerado pela IA a partir das avaliações do produto.
 * Cacheado: a IA só roda de novo quando chega avaliação nova
 * (`revalidateTag(aiSummaryTag(id), "max")` no POST de avaliações).
 * Erros do modelo não são cacheados: lançam e quem chama decide.
 */
async function generateAiSummary(productId: string): Promise<AiSummary> {
	"use cache";
	cacheTag(aiSummaryTag(productId));
	cacheLife("max");

	const feedbacks = await listFeedbacks(productId);
	if (feedbacks.length === 0) return { status: "empty" };

	const recent = feedbacks.slice(0, MAX_FEEDBACKS);
	const lines = recent.map(
		(feedback, i) =>
			`${i + 1}. Nota ${feedback.score}/5: ${feedback.comment
				.replace(/\s+/g, " ")
				.slice(0, MAX_COMMENT_CHARS)}`,
	);

	const result = await feedbackSummaryAgent.generate(
		`Resuma estas ${recent.length} avaliações:\n\n${lines.join("\n")}`,
	);

	const text = result.text.trim();
	if (!text) throw new Error("[ai-summary] o modelo não retornou texto");
	return { status: "ready", text, basedOn: recent.length };
}

/** Nunca lança: sem chave ou com falha da IA, a página segue sem o resumo. */
export async function getAiSummary(productId: string): Promise<AiSummary> {
	if (!process.env.OPENAI_API_KEY) return { status: "unavailable" };
	try {
		return await generateAiSummary(productId);
	} catch (error) {
		console.error("[ai-summary] falha ao gerar resumo:", error);
		return { status: "unavailable" };
	}
}
