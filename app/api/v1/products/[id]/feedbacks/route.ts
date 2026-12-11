import { nanoid } from "nanoid";
import { revalidateTag } from "next/cache";
import { after, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/current-user";
import { aiSummaryTag } from "@/lib/data/ai-summary";
import { insertFeedback, toFeedback } from "@/lib/data/feedbacks";
import { getProductById, type ProductDetail } from "@/lib/data/product-detail";
import { notifyFeedbackCreated } from "@/lib/integrations/n8n";
import { createFeedbackSchema } from "@/lib/validations/feedback";

/**
 * POST /api/v1/products/{id}/feedbacks
 * Cria uma avaliação (nota 1–5 + comentário) para o produto.
 * Exige sessão: o autor (`created_by`) vem SEMPRE da sessão, nunca do body.
 */
export async function POST(
	request: Request,
	ctx: RouteContext<"/api/v1/products/[id]/feedbacks">,
) {
	// 1. Autenticação
	const user = await getCurrentUser();
	if (!user) {
		return NextResponse.json(
			{ error: "Faça login para avaliar" },
			{ status: 401 },
		);
	}

	// 2. Parse do JSON
	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return NextResponse.json(
			{ error: "Corpo da requisição não é um JSON válido" },
			{ status: 400 },
		);
	}

	// 3. Validação (mesma regra do cliente)
	const parsed = createFeedbackSchema.safeParse(body);
	if (!parsed.success) {
		return NextResponse.json(
			{
				error: "Dados inválidos",
				issues: parsed.error.flatten().fieldErrors,
			},
			{ status: 400 },
		);
	}

	// 4. Produto precisa existir
	const { id: productId } = await ctx.params;
	let product: ProductDetail;
	try {
		const found = await getProductById(productId);
		if (!found) {
			return NextResponse.json(
				{ error: "Produto não encontrado" },
				{ status: 404 },
			);
		}
		product = found;
	} catch (error) {
		console.error("[feedbacks] erro ao buscar produto:", error);
		return NextResponse.json(
			{ error: "Não foi possível enviar a avaliação" },
			{ status: 500 },
		);
	}

	// 5. Persistência
	const { data, error } = await insertFeedback({
		id: nanoid(),
		productId,
		createdBy: user.id,
		score: parsed.data.score,
		comment: parsed.data.comment,
	});

	if (error || !data) {
		// FK violada: produto removido entre a checagem e o insert
		if (error?.code === "23503" && error.message.includes("product_id")) {
			return NextResponse.json(
				{ error: "Produto não encontrado" },
				{ status: 404 },
			);
		}
		console.error("[feedbacks] erro ao inserir avaliação:", error);
		return NextResponse.json(
			{ error: "Não foi possível enviar a avaliação" },
			{ status: 500 },
		);
	}

	// 6. Sucesso; o n8n é avisado depois da resposta, sem atrasar quem avaliou
	const feedback = toFeedback(data);
	// Resumo de IA fica velho: a próxima visita vê o antigo e dispara um novo
	revalidateTag(aiSummaryTag(productId), "max");
	after(() =>
		notifyFeedbackCreated({
			event: "feedback.created",
			feedback: {
				id: feedback.id,
				score: feedback.score,
				comment: feedback.comment,
				createdAt: feedback.createdAt,
			},
			product: { id: product.id, name: product.name },
			author: feedback.author,
		}),
	);

	return NextResponse.json({ feedback }, { status: 201 });
}
