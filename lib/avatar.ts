/**
 * URL de avatar mockado via DiceBear (https://www.dicebear.com/).
 * Mesmo seed → mesmo avatar. Use o id da conta como seed.
 */
export function avatarUrl(seed: string): string {
	return `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(seed)}&backgroundColor=e0a43b,2ba295,f6f4ef`;
}
