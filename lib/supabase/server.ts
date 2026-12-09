import { createClient } from "@supabase/supabase-js";

/**
 * Client do Supabase para uso EXCLUSIVO no servidor (API).
 * Usa a service role key, que ignora RLS — nunca exponha no cliente.
 */
export function createSupabaseAdmin() {
	const url = process.env.SUPABASE_URL;
	const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

	if (!url || !serviceRoleKey) {
		throw new Error(
			"Variáveis SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY não configuradas (.env.local)",
		);
	}

	return createClient(url, serviceRoleKey, {
		auth: { persistSession: false, autoRefreshToken: false },
	});
}
