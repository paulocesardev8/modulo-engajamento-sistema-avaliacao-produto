"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/validations/product";

/** Domínio legível do link externo ("loja.exemplo.com.br"), para o rótulo do card. */
function displayHost(url: string): string {
	try {
		return new URL(url).hostname.replace(/^www\./, "");
	} catch {
		return url;
	}
}

/**
 * Card de produto da home.
 * - O card inteiro é clicável (pseudo-elemento do link do nome) → /products/{id}.
 * - Link externo fica acima da camada clicável (z-10) e abre em nova aba.
 * - Imagem nativa com lazy loading + fallback (inicial do nome) se faltar ou falhar.
 */
export function ProductCard({ product }: { product: Product }) {
	const host = displayHost(product.externalLink);

	return (
		<article className="group relative flex w-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xs transition-[border-color,box-shadow,translate] duration-300 ease-out hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 has-[[data-card-link]:focus-visible]:border-primary has-[[data-card-link]:focus-visible]:ring-3 has-[[data-card-link]:focus-visible]:ring-ring/40 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
			<div className="relative aspect-[4/3] overflow-hidden bg-muted">
				<ProductImage src={product.imageUrl} name={product.name} />

				{/* Barra de sinal: varre o topo do card no hover (assinatura do design system) */}
				<span
					aria-hidden="true"
					className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-signal transition-transform duration-500 ease-out group-hover:scale-x-100 group-has-[[data-card-link]:focus-visible]:scale-x-100 motion-reduce:transition-none"
				/>

				<span className="absolute bottom-2.5 left-2.5 max-w-[calc(100%-1.25rem)] truncate rounded-md bg-background/85 px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground backdrop-blur-sm">
					{host}
				</span>
			</div>

			<div className="flex flex-1 flex-col gap-2 p-4">
				<h2 className="font-display text-lg font-semibold leading-snug tracking-tight text-balance">
					<Link
						href={`/products/${product.id}`}
						data-card-link
						className="outline-none after:absolute after:inset-0 after:content-[''] group-hover:text-primary"
					>
						{product.name}
					</Link>
				</h2>

				<p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
					{product.description ?? "Sem descrição cadastrada."}
				</p>

				<div className="mt-auto flex items-center justify-between gap-3 border-t border-dashed border-border pt-3">
					<span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground transition-colors group-hover:text-primary">
						Ver avaliações
					</span>
					<a
						href={product.externalLink}
						target="_blank"
						rel="noopener noreferrer"
						aria-label={`Abrir o site de ${product.name} em nova aba`}
						title={`Abrir ${host}`}
						className="relative z-10 inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
					>
						<ArrowUpRight className="size-4" aria-hidden="true" />
					</a>
				</div>
			</div>
		</article>
	);
}

function ProductImage({ src, name }: { src: string | null; name: string }) {
	const [failed, setFailed] = useState(false);
	const ref = useRef<HTMLImageElement>(null);

	// Se a imagem falhou antes da hidratação, o onError não dispara: checa aqui.
	useEffect(() => {
		const img = ref.current;
		if (img?.complete && img.naturalWidth === 0) setFailed(true);
	}, []);

	if (!src || failed) return <ImageFallback name={name} />;

	return (
		// biome-ignore lint/performance/noImgElement: imagens de domínios arbitrários (cadastro manual); next/image exigiria remotePatterns curinga e abriria o otimizador a abuso.
		<img
			ref={ref}
			src={src}
			alt=""
			loading="lazy"
			decoding="async"
			onError={() => setFailed(true)}
			className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
		/>
	);
}

/** Fallback "tinta": inicial do nome em Bricolage sobre fundo ink com brilho teal. */
function ImageFallback({ name }: { name: string }) {
	const initial = name.trim().charAt(0).toUpperCase() || "?";
	return (
		<div
			aria-hidden="true"
			className="relative flex size-full items-center justify-center overflow-hidden bg-[#14181d]"
		>
			<div className="absolute -bottom-1/3 left-1/2 size-3/4 -translate-x-1/2 rounded-full bg-[#2ba295]/25 blur-3xl" />
			<span className="relative font-display text-7xl font-semibold text-[#eceae3]/90">
				{initial}
			</span>
			<span className="absolute top-3 right-3 font-mono text-[10px] uppercase tracking-wider text-[#eceae3]/45">
				Sem imagem
			</span>
		</div>
	);
}
