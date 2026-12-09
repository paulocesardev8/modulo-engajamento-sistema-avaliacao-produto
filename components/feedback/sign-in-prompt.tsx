import { LockKeyhole } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

/** Bloco exibido a quem não está logado, no lugar do formulário. */
export function SignInPrompt({ productId }: { productId: string }) {
	const next = `/products/${encodeURIComponent(productId)}`;

	return (
		<div className="flex flex-col gap-5 rounded-xl border border-border bg-card p-6 sm:flex-row sm:items-center sm:p-7">
			<span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-signal/15 text-signal">
				<LockKeyhole className="size-5" aria-hidden="true" />
			</span>
			<div className="flex-1 space-y-1">
				<h2 className="font-display text-xl font-semibold">
					Entre para deixar sua avaliação
				</h2>
				<p className="text-sm text-muted-foreground">
					As avaliações são públicas, mas só pessoas com conta podem publicar
					uma nota e um comentário.
				</p>
			</div>
			<div className="flex gap-2">
				<Link
					href={`/auth/sign-in?next=${encodeURIComponent(next)}`}
					className={buttonVariants({ size: "lg", className: "px-4" })}
				>
					Entrar
				</Link>
				<Link
					href="/auth/sign-up"
					className={buttonVariants({
						size: "lg",
						variant: "outline",
						className: "px-4",
					})}
				>
					Criar conta
				</Link>
			</div>
		</div>
	);
}
