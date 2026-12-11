import { Sparkles } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { getAiSummary } from "@/lib/data/ai-summary";

/** Selo "IA" e moldura teal: deixa claro que o texto foi gerado por modelo. */
function AiFrame({ children }: { children: React.ReactNode }) {
	return (
		<section
			aria-labelledby="ai-summary-heading"
			className="relative overflow-hidden rounded-xl border border-primary/25 bg-accent/60 p-6 sm:p-7"
		>
			<div
				aria-hidden="true"
				className="absolute -left-20 -top-24 size-64 rounded-full bg-primary/15 blur-[80px]"
			/>
			<div className="relative space-y-4">
				<header className="flex flex-wrap items-center gap-3">
					<span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-primary-foreground">
						<Sparkles aria-hidden="true" className="size-3.5" />
						IA
					</span>
					<h2
						id="ai-summary-heading"
						className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary"
					>
						Resumo das avaliações
					</h2>
				</header>
				{children}
			</div>
		</section>
	);
}

/** Resumo geral das avaliações, gerado pelo agente Mastra. Some se não houver o que mostrar. */
export async function AiSummaryCard({ productId }: { productId: string }) {
	const summary = await getAiSummary(productId);
	if (summary.status !== "ready") return null;

	return (
		<AiFrame>
			<p className="max-w-3xl text-pretty text-base leading-relaxed text-foreground sm:text-lg">
				{summary.text}
			</p>
			<p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
				Gerado por IA a partir de {summary.basedOn}{" "}
				{summary.basedOn === 1 ? "avaliação" : "avaliações"} · pode conter
				imprecisões
			</p>
		</AiFrame>
	);
}

export function AiSummarySkeleton() {
	return (
		<AiFrame>
			<div className="space-y-2.5">
				<p role="status" className="sr-only">
					Gerando resumo
				</p>
				<Skeleton className="h-4 w-full max-w-3xl" />
				<Skeleton className="h-4 w-11/12 max-w-3xl" />
				<Skeleton className="h-4 w-2/3 max-w-2xl" />
			</div>
		</AiFrame>
	);
}
