import { z } from "zod";

export const FEEDBACK_COMMENT_MAX = 1000;

/**
 * Schema da nova avaliação.
 * Compartilhado entre o formulário (React-Hook-Form) e a API (Route Handler).
 * `created_by` e `product_id` NÃO fazem parte do body: vêm da sessão e da URL.
 */
export const createFeedbackSchema = z.object({
	score: z
		.number({ error: "Escolha uma nota de 1 a 5" })
		.int("Escolha uma nota de 1 a 5")
		.min(1, "Escolha uma nota de 1 a 5")
		.max(5, "Escolha uma nota de 1 a 5"),
	comment: z
		.string({ error: "Escreva um comentário" })
		.trim()
		.min(1, "Escreva um comentário")
		.max(
			FEEDBACK_COMMENT_MAX,
			`O comentário pode ter até ${FEEDBACK_COMMENT_MAX} caracteres`,
		),
});

export type CreateFeedbackInput = z.infer<typeof createFeedbackSchema>;
