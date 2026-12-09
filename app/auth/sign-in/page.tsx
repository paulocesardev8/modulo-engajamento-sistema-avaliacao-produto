import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthBrandMark } from "@/components/auth-brand-mark";
import { SignalVisual } from "@/components/signal-visual";
import { ThemeToggle } from "@/components/theme-toggle";
import { getCurrentUser } from "@/lib/auth/current-user";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = {
	title: "Entrar",
};

/**
 * Quem já está logado não precisa ver o login: volta para a home.
 * Lê o cookie de sessão, por isso fica atrás de <Suspense> (cacheComponents);
 * o restante da página entra no static shell.
 */
async function RedirectIfSignedIn() {
	const user = await getCurrentUser();
	if (user) redirect("/");
	return null;
}

export default function SignInPage() {
	return (
		<main className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
			<Suspense fallback={null}>
				<RedirectIfSignedIn />
			</Suspense>

			{/* Painel-instrumento (desktop): o mesmo do sign-up, com copy de retorno */}
			<aside className="relative hidden flex-col justify-between overflow-hidden bg-[#0b0f14] p-12 text-white lg:flex">
				<div
					aria-hidden="true"
					className="absolute -left-20 -top-24 size-80 rounded-full bg-signal/15 blur-[90px]"
				/>
				<AuthBrandMark href="/" className="relative" />

				<div className="relative space-y-10">
					<div className="space-y-4">
						<p className="font-mono text-[11px] uppercase tracking-[0.22em] text-signal">
							Bem-vindo de volta
						</p>
						<h2 className="text-balance font-display text-[2.5rem] font-semibold leading-[1.05]">
							Os sinais continuaram chegando enquanto você esteve fora.
						</h2>
						<p className="max-w-sm text-pretty text-sm leading-relaxed text-white/60">
							Entre para ver as notas e os comentários mais recentes e deixar a
							sua avaliação nos produtos que você usa.
						</p>
					</div>

					<SignalVisual />
				</div>

				<p className="relative font-mono text-[11px] uppercase tracking-wider text-white/40">
					© 2026 Módulo de Engajamento
				</p>
			</aside>

			{/* Painel do formulário */}
			<div className="relative flex items-center justify-center p-6 sm:p-10 lg:border-l lg:border-border">
				<div className="absolute right-4 top-4">
					<ThemeToggle />
				</div>

				<div className="w-full max-w-sm space-y-8">
					{/* Marca compacta no mobile (onde o painel não aparece) */}
					<AuthBrandMark href="/" className="w-fit lg:hidden" />

					<header className="space-y-2">
						<h1 className="font-display text-3xl font-semibold tracking-tight">
							Entrar
						</h1>
						<p className="text-sm text-muted-foreground">
							Use o e-mail e a senha da sua conta.
						</p>
					</header>

					<SignInForm />
				</div>
			</div>
		</main>
	);
}
