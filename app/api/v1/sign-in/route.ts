import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth/session";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { signInSchema } from "@/lib/validations/sign-in";

const INVALID_CREDENTIALS = "E-mail ou senha inválidos.";

// Hash bcrypt com o mesmo custo do sign-up (12). Quando o e-mail não existe,
// comparamos contra ele para que o tempo de resposta não revele quais e-mails
// estão cadastrados. Gerado uma única vez por processo.
let dummyHashPromise: Promise<string> | undefined;
function getDummyHash() {
	dummyHashPromise ??= bcrypt.hash("dummy-password-for-timing", 12);
	return dummyHashPromise;
}

type AccountRow = {
	id: string;
	first_name: string;
	last_name: string;
	email: string;
	password: string;
	active: boolean;
};

/**
 * POST /api/v1/sign-in
 * Autentica com e-mail + senha (tabela `accounts`) e cria a sessão em cookie.
 * 200 sucesso · 400 dados mal formatados · 401 credenciais inválidas · 500 erro interno.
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
	const parsed = signInSchema.safeParse(body);
	if (!parsed.success) {
		return NextResponse.json(
			{
				error: "Dados inválidos",
				issues: parsed.error.flatten().fieldErrors,
			},
			{ status: 400 },
		);
	}

	const { email, password } = parsed.data;

	try {
		// 3. Busca da conta
		const supabase = createSupabaseAdmin();
		const { data: account, error } = await supabase
			.from("accounts")
			.select("id, first_name, last_name, email, password, active")
			.eq("email", email)
			.maybeSingle<AccountRow>();

		if (error) {
			console.error("[sign-in] erro ao buscar conta:", error);
			return NextResponse.json(
				{ error: "Não foi possível entrar agora. Tente novamente." },
				{ status: 500 },
			);
		}

		// 4. Comparação em tempo constante-ish (sempre roda um bcrypt.compare)
		const hash = account?.password ?? (await getDummyHash());
		const passwordMatches = await bcrypt.compare(password, hash);

		// 5. Mensagem única para qualquer falha de credencial
		if (!account || !passwordMatches || !account.active) {
			return NextResponse.json({ error: INVALID_CREDENTIALS }, { status: 401 });
		}

		// 6. Sessão + resposta
		await createSession(account.id);

		return NextResponse.json(
			{
				user: {
					id: account.id,
					firstName: account.first_name,
					lastName: account.last_name,
					email: account.email,
				},
			},
			{ status: 200 },
		);
	} catch (error) {
		console.error("[sign-in] erro inesperado:", error);
		return NextResponse.json(
			{ error: "Não foi possível entrar agora. Tente novamente." },
			{ status: 500 },
		);
	}
}
