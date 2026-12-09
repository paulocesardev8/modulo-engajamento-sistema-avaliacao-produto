import { SignalTrace } from "@/components/products/signal-trace";

/** Catálogo sem produtos: o "instrumento" em repouso, sem sinal. */
export function EmptyState() {
	return (
		<div className="flex flex-col items-center gap-6 rounded-2xl border border-dashed border-border bg-card/60 px-6 py-16 text-center">
			<SignalTrace variant="flat" className="max-w-xs" />
			<div className="flex max-w-md flex-col gap-2">
				<p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
					Sem sinal · 0 produtos
				</p>
				<h2 className="font-display text-2xl font-semibold tracking-tight">
					Nenhum produto no catálogo ainda
				</h2>
				<p className="text-sm text-muted-foreground">
					Assim que um produto for cadastrado, ele aparece aqui pronto para
					receber avaliações.
				</p>
			</div>
		</div>
	);
}
