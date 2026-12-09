import type { FeedbackSummary as Summary } from "@/lib/data/feedbacks";
import { Stars } from "./stars";

/**
 * Painel-instrumento (assinatura do design system): média + distribuição 5★→1★.
 * Mesma linguagem do `SignalVisual` do sign-up, agora com dados reais.
 */
export function FeedbackSummary({ summary }: { summary: Summary }) {
	const { total, average, distribution } = summary;
	const max = Math.max(1, ...distribution.map((row) => row.count));

	return (
		<div className="relative overflow-hidden rounded-xl bg-[#0b0f14] p-6 text-white sm:p-7">
			<div
				aria-hidden="true"
				className="absolute -right-16 -top-20 size-56 rounded-full bg-signal/15 blur-[70px]"
			/>

			<div className="relative">
				<p className="font-mono text-[11px] uppercase tracking-[0.22em] text-signal">
					Leitura das avaliações
				</p>

				<div className="mt-5 flex items-end gap-4">
					<span className="font-mono text-6xl leading-none tabular-nums">
						{average === null ? "—" : average.toFixed(1)}
					</span>
					<div className="space-y-1.5 pb-1">
						<Stars
							value={average ?? 0}
							className="text-lg"
							emptyClassName="text-white/20"
						/>
						<p className="font-mono text-[11px] uppercase tracking-wider text-white/50">
							{total === 0
								? "Sem avaliações"
								: `${total} ${total === 1 ? "avaliação" : "avaliações"}`}
						</p>
					</div>
				</div>

				<dl className="mt-7 space-y-2.5 border-t border-white/10 pt-6">
					{distribution.map((row, i) => (
						<div key={row.score} className="flex items-center gap-3">
							<dt className="w-8 shrink-0 font-mono text-xs tabular-nums text-signal">
								{row.score}★
							</dt>
							<div
								aria-hidden="true"
								className="h-2 flex-1 overflow-hidden rounded-full bg-white/10"
							>
								<div
									className="signal-bar h-full rounded-full bg-signal"
									style={
										{
											width: `${(row.count / max) * 100}%`,
											"--delay": `${i * 110}ms`,
										} as React.CSSProperties
									}
								/>
							</div>
							<dd className="w-8 shrink-0 text-right font-mono text-xs tabular-nums text-white/55">
								<span className="sr-only">
									{row.count === 1 ? "1 avaliação" : `${row.count} avaliações`}
								</span>
								<span aria-hidden="true">{row.count}</span>
							</dd>
						</div>
					))}
				</dl>
			</div>
		</div>
	);
}
