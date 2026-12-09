import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import type { ProductDetail } from "@/lib/data/product-detail";

export function ProductHero({ product }: { product: ProductDetail }) {
	const initial = product.name.trim().charAt(0).toUpperCase() || "★";

	return (
		<section className="space-y-8">
			<Link
				href="/"
				className="inline-flex items-center gap-1.5 rounded-sm font-mono text-[11px] uppercase tracking-wider text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
			>
				<ArrowLeft className="size-3.5" aria-hidden="true" />
				Voltar para os produtos
			</Link>

			<div className="grid items-center gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
				<div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-[#0b0f14]">
					{product.imageUrl ? (
						// biome-ignore lint/performance/noImgElement: imagens de domínios arbitrários; next/image exigiria remotePatterns abertos.
						<img
							src={product.imageUrl}
							alt={product.name}
							decoding="async"
							fetchPriority="high"
							className="size-full object-cover"
						/>
					) : (
						<div
							aria-hidden="true"
							className="flex size-full items-center justify-center font-display text-8xl font-semibold text-signal"
						>
							{initial}
						</div>
					)}
				</div>

				<div className="space-y-6">
					<p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
						Produto
					</p>
					<h1 className="text-balance font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
						{product.name}
					</h1>
					{product.description && (
						<p className="max-w-prose text-pretty leading-relaxed text-muted-foreground">
							{product.description}
						</p>
					)}
					<a
						href={product.externalLink}
						target="_blank"
						rel="noopener noreferrer"
						className={buttonVariants({ size: "lg", className: "px-4" })}
					>
						Visitar produto
						<ArrowUpRight data-icon="inline-end" aria-hidden="true" />
						<span className="sr-only">(abre em nova aba)</span>
					</a>
				</div>
			</div>
		</section>
	);
}
