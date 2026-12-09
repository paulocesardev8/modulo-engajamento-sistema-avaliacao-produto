import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import { NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { signUpSchema } from "@/lib/validations/sign-up";

const SALT_ROUNDS = 12;

/**
 * POST /api/v1/sign-up
 * Cria uma nova conta na tabela `accounts`.
 * Recebe os dados como JSON no body. Retorna 201 em sucesso.
 */
export async function POST(request: Request) {
	// 1. Parse do JSON
	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return NextResponse.json(
			{ error: "Corpo da requisição não é um JSON válido" },
			{ status: 400 },
		);
	}

	// 2. Validação (mesma regra do cliente)
	const parsed = signUpSchema.safeParse(body);
	if (!parsed.success) {
		return NextResponse.json(
			{
				error: "Dados inválidos",
				issues: parsed.error.flatten().fieldErrors,
			},
			{ status: 400 },
		);
	}

	const { firstName, lastName, email, password } = parsed.data;

	// 3. Hash seguro da senha (salt gerado explicitamente e armazenado)
	const salt = await bcrypt.genSalt(SALT_ROUNDS);
	const hashedPassword = await bcrypt.hash(password, salt);

	// 4. Persistência
	const supabase = createSupabaseAdmin();
	const now = new Date().toISOString();

	const { error } = await supabase.from("accounts").insert({
		id: nanoid(),
		first_name: firstName,
		last_name: lastName,
		email,
		password: hashedPassword,
		salt,
		active: true,
		created_at: now,
		updated_at: now,
	});

	if (error) {
		// Violação de unicidade (e-mail já cadastrado)
		if (error.code === "23505") {
			return NextResponse.json(
				{ error: "Já existe uma conta com este e-mail" },
				{ status: 409 },
			);
		}
		console.error("[sign-up] erro ao inserir conta:", error);
		return NextResponse.json(
			{ error: "Não foi possível criar a conta" },
			{ status: 500 },
		);
	}

	// 5. Sucesso
	return NextResponse.json(
		{ message: "Conta criada com sucesso" },
		{ status: 201 },
	);
}
