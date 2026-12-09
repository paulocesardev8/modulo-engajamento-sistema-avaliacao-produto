import { deleteSession } from "@/lib/auth/session";

/**
 * POST /api/v1/sign-out
 * Encerra a sessão apagando o cookie. Idempotente: 204 mesmo sem sessão.
 */
export async function POST() {
	await deleteSession();
	return new Response(null, { status: 204 });
}
