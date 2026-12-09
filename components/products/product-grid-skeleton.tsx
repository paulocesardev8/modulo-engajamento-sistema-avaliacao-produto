import { cn } from "@/lib/utils";

/** Grid responsivo da listagem: 1 / 2 / 3 / 4 colunas. */
export const PRODUCT_GRID_CLASS =
	"grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

/** Card-esqueleto com a mesma geometria do ProductCard. */
export function ProductCardSkeleton() {
	const block = "rounded-md bg-muted animate-pulse motion-reduce:animate-none";
	return (
		<div
			aria-hidden="true"
			className="flex flex-col overflow-hidden rounded-xl border border-border bg-card"
		>
			<div className="aspect-[4/3] animate-pulse bg-muted motion-reduce:animate-none" />
			<div className="flex flex-col gap-2.5 p-4">
				<div className={cn(block, "h-5 w-3/4")} />
				<div className={cn(block, "h-3.5 w-full")} />
				<div className={cn(block, "h-3.5 w-2/3")} />
				<div className="mt-2 flex items-center justify-between border-t border-dashed border-border pt-3">
					<div className={cn(block, "h-3 w-24")} />
					<div className={cn(block, "size-6")} />
				</div>
			</div>
		</div>
	);
}

/** Skeletons extras para o fim do grid (carregando a próxima página). */
export function ProductCardSkeletons({ count = 4 }: { count?: number }) {
	return Array.from({ length: count }, (_, i) => (
		// biome-ignore lint/suspicious/noArrayIndexKey: placeholders estáticos, sem reordenação
		<ProductCardSkeleton key={i} />
	));
}

/** Estado de carregamento da primeira página. */
export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
	return (
		<div role="status" aria-live="polite">
			<span className="sr-only">Carregando produtos…</span>
			<div className={PRODUCT_GRID_CLASS}>
				<ProductCardSkeletons count={count} />
			</div>
		</div>
	);
}
