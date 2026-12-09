"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { AlertCircle, RotateCw } from "lucide-react";
import { useEffect, useRef } from "react";
import { EmptyState } from "@/components/products/empty-state";
import { ProductCard } from "@/components/products/product-card";
import {
	PRODUCT_GRID_CLASS,
	ProductCardSkeletons,
	ProductGridSkeleton,
} from "@/components/products/product-grid-skeleton";
import { SignalTrace } from "@/components/products/signal-trace";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
	PRODUCTS_PAGE_SIZE,
	type ProductsPage,
} from "@/lib/validations/product";

export const PRODUCTS_QUERY_KEY = ["products", "feed"] as const;

async function fetchProductsPage(
	cursor: string | null,
	signal: AbortSignal,
): Promise<ProductsPage> {
	const params = new URLSearchParams({ limit: String(PRODUCTS_PAGE_SIZE) });
	if (cursor) params.set("cursor", cursor);

	const res = await fetch(`/api/v1/products?${params}`, { signal });
	if (!res.ok) {
		throw new Error(`Falha ao carregar produtos (HTTP ${res.status})`);
	}
	return res.json();
}

/**
 * Listagem com scroll infinito.
 * A 1ª página chega do servidor (cacheada, no static shell) como `initialData`;
 * o cliente só busca a partir da 2ª. Se o servidor não conseguiu a 1ª página
 * (`initialPage` null), o cliente busca tudo pela API.
 */
export function ProductFeed({
	initialPage,
}: {
	initialPage: ProductsPage | null;
}) {
	const {
		data,
		error,
		isPending,
		isError,
		refetch,
		isRefetching,
		fetchNextPage,
		hasNextPage,
		isFetchingNextPage,
		isFetchNextPageError,
	} = useInfiniteQuery({
		queryKey: PRODUCTS_QUERY_KEY,
		queryFn: ({ pageParam, signal }) => fetchProductsPage(pageParam, signal),
		initialPageParam: null as string | null,
		getNextPageParam: (lastPage) => lastPage.nextCursor,
		initialData: initialPage
			? { pages: [initialPage], pageParams: [null] }
			: undefined,
		// Evita refazer na montagem a página que acabou de vir do servidor.
		staleTime: 60_000,
	});

	// Sentinela: pede a próxima página ~600px antes do fim da lista.
	const sentinelRef = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const el = sentinelRef.current;
		if (!el || !hasNextPage || isFetchingNextPage || isFetchNextPageError) {
			return;
		}
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					void fetchNextPage();
				}
			},
			{ rootMargin: "600px 0px" },
		);
		observer.observe(el);
		return () => observer.disconnect();
	}, [hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage]);

	if (isPending) return <ProductGridSkeleton />;

	if (isError && !data) {
		return (
			<Alert variant="destructive" className="mx-auto max-w-lg">
				<AlertCircle aria-hidden="true" />
				<AlertTitle>Não foi possível carregar os produtos</AlertTitle>
				<AlertDescription className="flex flex-col items-start gap-3">
					<p>
						O catálogo não respondeu. Verifique sua conexão e tente novamente.
					</p>
					<Button
						variant="outline"
						size="sm"
						onClick={() => void refetch()}
						disabled={isRefetching}
					>
						<RotateCw
							aria-hidden="true"
							className={isRefetching ? "animate-spin" : undefined}
						/>
						Tentar novamente
					</Button>
				</AlertDescription>
			</Alert>
		);
	}

	const products = data.pages.flatMap((page) => page.items);
	if (products.length === 0) return <EmptyState />;

	return (
		<div className="flex flex-col gap-10">
			<ul className={PRODUCT_GRID_CLASS} aria-label="Produtos">
				{products.map((product) => (
					<li key={product.id} className="flex">
						<ProductCard product={product} />
					</li>
				))}
				{isFetchingNextPage && (
					<li aria-hidden="true" className="contents">
						<ProductCardSkeletons count={4} />
					</li>
				)}
			</ul>

			<div ref={sentinelRef} aria-hidden="true" />

			<div
				aria-live="polite"
				className="flex min-h-16 flex-col items-center gap-3"
			>
				{isFetchingNextPage ? (
					<FeedStatus variant="live" label="Sintonizando mais produtos…" />
				) : isFetchNextPageError ? (
					<Alert variant="destructive" className="max-w-md">
						<AlertCircle aria-hidden="true" />
						<AlertTitle>Não foi possível carregar mais produtos</AlertTitle>
						<AlertDescription className="flex flex-col items-start gap-3">
							<p>{error?.message ?? "Erro inesperado."}</p>
							<Button
								variant="outline"
								size="sm"
								onClick={() => void fetchNextPage()}
							>
								<RotateCw aria-hidden="true" />
								Tentar novamente
							</Button>
						</AlertDescription>
					</Alert>
				) : hasNextPage ? (
					// Fallback acessível ao scroll infinito (teclado / leitores de tela).
					<Button variant="outline" onClick={() => void fetchNextPage()}>
						Carregar mais produtos
					</Button>
				) : (
					<FeedStatus
						variant="flat"
						label={`Fim do catálogo · ${products.length} ${
							products.length === 1 ? "produto" : "produtos"
						}`}
					/>
				)}
			</div>
		</div>
	);
}

function FeedStatus({
	variant,
	label,
}: {
	variant: "live" | "flat";
	label: string;
}) {
	return (
		<div className="flex w-full max-w-sm flex-col items-center gap-3">
			<SignalTrace variant={variant} />
			<p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
				{label}
			</p>
		</div>
	);
}
