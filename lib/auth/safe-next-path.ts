/**
 * Normaliza o parâmetro `?next=` do sign-in para evitar open redirect:
 * aceita apenas caminhos relativos ao site (começam com `/`, mas não com `//` ou `/\`).
 * Seguro para cliente e servidor.
 */
export function safeNextPath(
	value: string | string[] | null | undefined,
	fallback = "/",
): string {
	const raw = Array.isArray(value) ? value[0] : value;
	if (!raw?.startsWith("/")) return fallback;
	if (raw.startsWith("//") || raw.startsWith("/\\")) return fallback;
	if (raw.startsWith("/auth/sign-in")) return fallback;
	return raw;
}
