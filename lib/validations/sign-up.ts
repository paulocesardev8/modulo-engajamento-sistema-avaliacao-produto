import { z } from "zod";

/**
 * Schema de validação do sign-up.
 * Compartilhado entre a camada de cliente (React-Hook-Form) e a API (Route Handler),
 * garantindo a mesma regra nos dois lados.
 */
export const signUpSchema = z
	.object({
		firstName: z
			.string()
			.trim()
			.min(1, "Informe o primeiro nome")
			.max(100, "Primeiro nome muito longo"),
		lastName: z
			.string()
			.trim()
			.min(1, "Informe o sobrenome")
			.max(100, "Sobrenome muito longo"),
		email: z.string().trim().toLowerCase().email("E-mail inválido"),
		// bcrypt trunca em 72 bytes; limitamos para evitar comportamento silencioso.
		password: z
			.string()
			.min(8, "A senha deve ter ao menos 8 caracteres")
			.max(72, "A senha deve ter no máximo 72 caracteres"),
		confirmPassword: z.string(),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: "As senhas não coincidem",
		path: ["confirmPassword"],
	});

export type SignUpInput = z.infer<typeof signUpSchema>;
