import { SiteHeader } from "@/components/site-header";

/**
 * Layout base da plataforma: header + conteúdo.
 * As telas de autenticação (app/auth/**) ficam fora deste group.
 */
export default function PlatformLayout({ children }: LayoutProps<"/">) {
	return (
		<div className="flex min-h-screen flex-col">
			<SiteHeader />
			<main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
				{children}
			</main>
		</div>
	);
}
