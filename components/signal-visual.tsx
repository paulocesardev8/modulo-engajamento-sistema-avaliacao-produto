// Elemento-assinatura do sign-up: um "instrumento" que prenuncia o produto —
// a distribuição de avaliações (5★→1★) e a linha de pulso de engajamento.
// Dados ilustrativos e estáticos (sem Date/aleatório: compatível com o prerender).

const DISTRIBUTION = [
	{ star: 5, pct: 86, count: "1.02k" },
	{ star: 4, pct: 52, count: "624" },
	{ star: 3, pct: 22, count: "264" },
	{ star: 2, pct: 9, count: "108" },
	{ star: 1, pct: 5, count: "60" },
];

// Curva de engajamento (viewBox 0 0 320 90) — ascendente, com ruído sutil.
const PULSE_LINE =
	"M0 72 L20 66 L40 68 L60 54 L80 60 L100 46 L120 52 L140 38 L160 44 L180 31 L200 37 L220 25 L240 31 L260 19 L280 25 L300 13 L320 17";
const PULSE_AREA = `${PULSE_LINE} L320 90 L0 90 Z`;

export function SignalVisual() {
	return (
		<div className="w-full max-w-sm">
			{/* Distribuição de avaliações */}
			<div className="space-y-2.5">
				{DISTRIBUTION.map((row, i) => (
					<div key={row.star} className="flex items-center gap-3">
						<span className="w-8 shrink-0 font-mono text-xs tabular-nums text-signal">
							{row.star}★
						</span>
						<div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
							<div
								className="signal-bar h-full rounded-full bg-signal"
								style={
									{
										width: `${row.pct}%`,
										"--delay": `${i * 110}ms`,
									} as React.CSSProperties
								}
							/>
						</div>
						<span className="w-10 shrink-0 text-right font-mono text-xs tabular-nums text-white/55">
							{row.count}
						</span>
					</div>
				))}
			</div>

			{/* Pulso de engajamento */}
			<div className="mt-8">
				<svg
					viewBox="0 0 320 90"
					className="h-20 w-full"
					fill="none"
					role="img"
					aria-label="Pulso de engajamento em alta"
					preserveAspectRatio="none"
				>
					<title>Pulso de engajamento</title>
					<defs>
						<linearGradient id="signal-fade" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0%" stopColor="var(--signal)" stopOpacity="0.28" />
							<stop offset="100%" stopColor="var(--signal)" stopOpacity="0" />
						</linearGradient>
					</defs>
					<path
						d={PULSE_AREA}
						fill="url(#signal-fade)"
						className="signal-glow"
					/>
					<path
						d={PULSE_LINE}
						stroke="var(--signal)"
						strokeWidth="2.5"
						strokeLinecap="round"
						strokeLinejoin="round"
						className="signal-line"
						style={{ "--len": "640" } as React.CSSProperties}
					/>
				</svg>
			</div>

			{/* Leitura resumida — a face utilitária (mono) como "instrumento de medição" */}
			<div className="mt-7 flex items-baseline gap-6 border-t border-white/10 pt-6">
				<div>
					<div className="font-mono text-3xl tabular-nums text-white">4.8</div>
					<div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-white/50">
						Média
					</div>
				</div>
				<div>
					<div className="font-mono text-3xl tabular-nums text-white">2.1k</div>
					<div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-white/50">
						Sinais
					</div>
				</div>
				<div>
					<div className="font-mono text-3xl tabular-nums text-signal">
						+18%
					</div>
					<div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-white/50">
						Engajamento
					</div>
				</div>
			</div>
		</div>
	);
}
