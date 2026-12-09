import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function ProductNotFound() {
	return (
		<div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
			<p className="font-mono text-[11px] uppercase tracking-[0.22em] text-signal">
				Erro 404 · Sem sinal
			</p>
			<p
				aria-hidden="true"
				className="mt-6 font-mono text-3xl tracking-[0.3em] text-foreground/15"
			>
				★★★★★
			</p>
			<h1 className="mt-6 font-display text-3xl font-semibold tracking-tight">
				Produto não encontrado
			</h1>
			<p className="mt-2 text-pretty text-muted-foreground">
				O endereço pode estar incorreto ou o produto foi removido.
			</p>
			<Link
				href="/"
				className={buttonVariants({ size: "lg", className: "mt-8 px-4" })}
			>
				Ver todos os produtos
			</Link>
		</div>
	);
}
