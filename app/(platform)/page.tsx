import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { ProductFeed } from "@/components/products/product-feed";
import { ProductGridSkeleton } from "@/components/products/product-grid-skeleton";
import { getFirstProductsPage } from "@/lib/data/products";

export const metadata: Metadata = {
	title: "Produtos",
	description: "Catálogo público de produtos e suas avaliações.",
};

/**
 * Primeira página (cacheada com `'use cache'` + tag "products").
 * Em falha do banco devolve `null`: o cliente tenta de novo pela API e,
 * se persistir, mostra o estado de erro com "Tentar novamente".
 */
async function loadFirstPage() {
	try {
		return await getFirstProductsPage();
	} catch (error) {
		unstable_rethrow(error);
		console.error("[home] falha ao carregar a primeira página:", error);
		return null;
	}
}

/**
 * Home pública — listagem de produtos com scroll infinito.
 * Não lê cookies/sessão: o header cuida do usuário no próprio Suspense.
 */
export default function HomePage() {
	return (
		<section className="flex flex-col gap-10">
			<header className="flex flex-col gap-6 border-b border-border pb-8 sm:flex-row sm:items-end sm:justify-between">
				<div className="flex max-w-2xl flex-col gap-3">
					<p className="font-mono text-[11px] uppercase tracking-wider text-primary">
						Catálogo público
					</p>
					<h1 className="font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
						Produtos em avaliação
					</h1>
					<p className="text-pretty text-muted-foreground">
						Explore o catálogo, abra um produto e veja o que as pessoas estão
						dizendo sobre ele.
					</p>
				</div>
				<Suspense fallback={<CatalogCountFallback />}>
					<CatalogCount />
				</Suspense>
			</header>

			<Suspense fallback={<ProductGridSkeleton />}>
				<Catalog />
			</Suspense>
		</section>
	);
}

async function Catalog() {
	const page = await loadFirstPage();
	return (
		<ProductFeed
			initialPage={
				page ? { items: page.items, nextCursor: page.nextCursor } : null
			}
		/>
	);
}

/** Leitura do "instrumento": total de produtos no catálogo. */
async function CatalogCount() {
	const page = await loadFirstPage();
	if (!page) return null;
	return (
		<p className="flex items-baseline gap-2 sm:flex-col sm:items-end sm:gap-0.5">
			<span className="font-display text-4xl font-semibold tabular-nums leading-none">
				{page.total.toLocaleString("pt-BR")}
			</span>
			<span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
				{page.total === 1 ? "produto" : "produtos"} no catálogo
			</span>
		</p>
	);
}

function CatalogCountFallback() {
	return (
		<div
			aria-hidden="true"
			className="h-12 w-32 animate-pulse rounded-md bg-muted motion-reduce:animate-none"
		/>
	);
}
