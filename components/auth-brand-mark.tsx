import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Marca do produto (estrela âmbar + nome em Bricolage).
 * Usada no header da plataforma e nas telas de autenticação.
 */
export function AuthBrandMark({
	className,
	href,
}: {
	className?: string;
	href?: string;
}) {
	const content = (
		<>
			<span className="flex size-8 items-center justify-center rounded-md bg-signal font-mono text-base leading-none text-signal-foreground">
				★
			</span>
			<span className="font-display text-base font-semibold">
				Módulo de Engajamento
			</span>
		</>
	);

	if (href) {
		return (
			<Link
				href={href}
				className={cn(
					"flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
					className,
				)}
			>
				{content}
			</Link>
		);
	}

	return (
		<div className={cn("flex items-center gap-2.5", className)}>{content}</div>
	);
}
