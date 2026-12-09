import { z } from "zod";

/**
 * Schema de validação do sign-in.
 * Compartilhado entre a camada de cliente (React-Hook-Form) e a API (Route Handler).
 * Sem regra de força de senha aqui: no login só checamos o formato.
 */
export const signInSchema = z.object({
	email: z.string().trim().toLowerCase().email("E-mail inválido"),
	password: z
		.string()
		.min(1, "Informe a senha")
		.max(72, "A senha deve ter no máximo 72 caracteres"),
});

export type SignInInput = z.infer<typeof signInSchema>;
