import "server-only";

import { unstable_rethrow } from "next/navigation";
import { cache } from "react";
import { getSessionAccountId } from "@/lib/auth/session";
import { createSupabaseAdmin } from "@/lib/supabase/server";

/**
 * CONTRATO COMPARTILHADO (Fase 0) — não mudar a assinatura.
 * Consumido pelo header (sign-in) e pela página de detalhes (feedback).
 */
export type CurrentUser = {
	id: string;
	firstName: string;
	lastName: string;
	email: string;
};

type AccountRow = {
	id: string;
	first_name: string;
	last_name: string;
	email: string;
	active: boolean;
};

/**
 * Retorna a pessoa autenticada ou `null` (sem sessão, sessão inválida/expirada,
 * conta inexistente ou inativa). Nunca lança nem redireciona.
 *
 * Lê `cookies()`: em Server Components, chame atrás de `<Suspense>`.
 *
 * Deduplicado por request com `React.cache` (header + página leem uma vez só).
 * Não usamos `'use cache: private'` de propósito: o resultado ficaria no cache do
 * router no navegador (stale ≥ 30s) e o header poderia mostrar o usuário antigo
 * logo após login/logout; além disso a função também é usada em Route Handlers.
 */
export const getCurrentUser = cache(
	async function getCurrentUser(): Promise<CurrentUser | null> {
		try {
			const accountId = await getSessionAccountId();
			if (!accountId) return null;

			const supabase = createSupabaseAdmin();
			const { data, error } = await supabase
				.from("accounts")
				.select("id, first_name, last_name, email, active")
				.eq("id", accountId)
				.maybeSingle<AccountRow>();

			if (error) {
				console.error("[auth] erro ao buscar conta da sessão:", error);
				return null;
			}
			if (!data?.active) return null;

			return {
				id: data.id,
				firstName: data.first_name,
				lastName: data.last_name,
				email: data.email,
			};
		} catch (error) {
			// Erros de request-time do Next (ex.: prerender interrompido) precisam propagar.
			unstable_rethrow(error);
			console.error("[auth] falha ao resolver usuário atual:", error);
			return null;
		}
	},
);
