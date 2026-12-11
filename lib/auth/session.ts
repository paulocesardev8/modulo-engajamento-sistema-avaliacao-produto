import "server-only";

import { jwtVerify, SignJWT } from "jose";
import { io } from "next/cache";
import { cookies } from "next/headers";

/**
 * CONTRATO COMPARTILHADO (Fase 0) — sessão stateless em cookie httpOnly (JWT via `jose`).
 * Use apenas em Route Handlers / Server Components. Outras features devem consumir
 * `getCurrentUser()` de `@/lib/auth/current-user`, não este módulo.
 *
 * - `createSession` / `deleteSession` escrevem cookies: só em Route Handlers ou Server Functions.
 * - `getSessionAccountId` lê `cookies()`: em Server Components, apenas atrás de `<Suspense>`.
 */
export const SESSION_COOKIE_NAME = "session";

const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 dias
const ALGORITHM = "HS256";

function getSecretKey(): Uint8Array {
	const secret = process.env.SESSION_SECRET;
	if (!secret || secret.length < 32) {
		throw new Error(
			"Variável SESSION_SECRET não configurada ou com menos de 32 caracteres (.env.local)",
		);
	}
	return new TextEncoder().encode(secret);
}

export async function createSession(accountId: string): Promise<void> {
	const token = await new SignJWT({})
		.setProtectedHeader({ alg: ALGORITHM })
		.setSubject(accountId)
		.setIssuedAt()
		.setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
		.sign(getSecretKey());

	const cookieStore = await cookies();
	cookieStore.set(SESSION_COOKIE_NAME, token, {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
		path: "/",
		maxAge: SESSION_DURATION_SECONDS,
	});
}

/**
 * Retorna o id da conta da sessão atual ou `null` (sem cookie, assinatura inválida
 * ou expirada). Nunca lança por causa do token.
 */
export async function getSessionAccountId(): Promise<string | null> {
	const cookieStore = await cookies();
	const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
	if (!token) return null;

	// jwtVerify lê o relógio (`new Date()`) para checar a expiração. Com Cache
	// Components o prerender pode já ter os cookies: `io()` adia a leitura para a
	// request (em Route Handlers resolve na hora).
	await io();

	try {
		const { payload } = await jwtVerify(token, getSecretKey(), {
			algorithms: [ALGORITHM],
		});
		return typeof payload.sub === "string" && payload.sub ? payload.sub : null;
	} catch {
		return null;
	}
}

export async function deleteSession(): Promise<void> {
	const cookieStore = await cookies();
	cookieStore.delete(SESSION_COOKIE_NAME);
}
