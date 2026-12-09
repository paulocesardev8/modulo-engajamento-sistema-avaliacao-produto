import "server-only";
import { createSupabaseAdmin } from "@/lib/supabase/server";

/** Avaliação pública: nunca inclui e-mail nem outros dados sensíveis do autor. */
export type Feedback = {
	id: string;
	score: number;
	comment: string;
	createdAt: string;
	author: {
		id: string;
		firstName: string;
		lastName: string;
	};
};

export type FeedbackSummary = {
	total: number;
	/** Média com 1 casa decimal; `null` sem avaliações. */
	average: number | null;
	/** Contagem por nota, de 5★ a 1★. */
	distribution: { score: number; count: number }[];
};

type FeedbackRow = {
	id: string;
	score: number;
	comment: string;
	created_at: string;
	created_by: string;
	author: { first_name: string; last_name: string } | null;
};

const FEEDBACK_COLUMNS =
	"id, score, comment, created_at, created_by, author:accounts(first_name, last_name)";

function toFeedback(row: FeedbackRow): Feedback {
	return {
		id: row.id,
		score: row.score,
		comment: row.comment,
		createdAt: row.created_at,
		author: {
			id: row.created_by,
			firstName: row.author?.first_name ?? "Pessoa",
			lastName: row.author?.last_name ?? "",
		},
	};
}

/**
 * Todas as avaliações de um produto, mais recentes primeiro, com nome do autor.
 * Sem cache: a lista precisa refletir a avaliação recém-enviada no `router.refresh()`.
 */
export async function listFeedbacks(productId: string): Promise<Feedback[]> {
	const supabase = createSupabaseAdmin();
	const { data, error } = await supabase
		.from("products_feedbacks")
		.select(FEEDBACK_COLUMNS)
		.eq("product_id", productId)
		.order("created_at", { ascending: false })
		.order("id", { ascending: false })
		.overrideTypes<FeedbackRow[], { merge: false }>();

	if (error) {
		throw new Error(`Falha ao listar avaliações: ${error.message}`);
	}

	return (data ?? []).map(toFeedback);
}

/** Média e distribuição 5★→1★, calculadas a partir da lista (sem query extra). */
export function getFeedbackSummary(feedbacks: Feedback[]): FeedbackSummary {
	const counts = [0, 0, 0, 0, 0];
	let sum = 0;
	for (const feedback of feedbacks) {
		counts[feedback.score - 1] += 1;
		sum += feedback.score;
	}

	const total = feedbacks.length;
	return {
		total,
		average: total === 0 ? null : Math.round((sum / total) * 10) / 10,
		distribution: [5, 4, 3, 2, 1].map((score) => ({
			score,
			count: counts[score - 1],
		})),
	};
}

/** Insere uma avaliação. `createdBy` deve vir SEMPRE da sessão. */
export async function insertFeedback(input: {
	id: string;
	productId: string;
	createdBy: string;
	score: number;
	comment: string;
}) {
	const supabase = createSupabaseAdmin();
	return supabase
		.from("products_feedbacks")
		.insert({
			id: input.id,
			product_id: input.productId,
			created_by: input.createdBy,
			score: input.score,
			comment: input.comment,
		})
		.select(FEEDBACK_COLUMNS)
		.single()
		.overrideTypes<FeedbackRow, { merge: false }>();
}

export { toFeedback };
