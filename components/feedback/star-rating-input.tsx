"use client";

import { cn } from "cn";
import { useId, useState } from "react";

export const SCORE_LABELS = [
	"Péssimo",
	"Ruim",
	"Regular",
	"Bom",
	"Excelente",
] as const;

type StarRatingInputProps = {
	legend: string;
	legendClassName?: string;
	value: number;
	onChange: (value: number) => void;
	onBlur?: () => void;
	disabled?: boolean;
	invalid?: boolean;
	describedBy?: string;
};

/**
 * Seletor de nota 1–5 acessível, com radios nativos (visualmente ocultos):
 * Tab entra no grupo, setas mudam a nota, foco visível no rótulo-estrela.
 * Hover mostra prévia da nota e do rótulo ("Péssimo" … "Excelente").
 */
export function StarRatingInput({
	legend,
	legendClassName,
	value,
	onChange,
	onBlur,
	disabled,
	invalid,
	describedBy,
}: StarRatingInputProps) {
	const name = useId();
	const [hovered, setHovered] = useState<number | null>(null);
	const preview = hovered ?? value;

	return (
		<fieldset
			aria-describedby={describedBy}
			aria-invalid={invalid || undefined}
			disabled={disabled}
			className="space-y-2"
			onBlur={(event) => {
				if (!event.currentTarget.contains(event.relatedTarget)) onBlur?.();
			}}
		>
			<legend className={legendClassName}>{legend}</legend>

			<div className="flex flex-wrap items-center gap-x-4 gap-y-2">
				<div className="flex">
					{SCORE_LABELS.map((label, index) => {
						const star = index + 1;
						const active = star <= preview;
						return (
							<label
								key={label}
								onMouseEnter={() => setHovered(star)}
								onMouseLeave={() => setHovered(null)}
								className={cn(
									"flex size-11 cursor-pointer items-center justify-center rounded-lg text-3xl leading-none transition-[color,transform] duration-150",
									"has-focus-visible:ring-3 has-focus-visible:ring-signal/60",
									"has-disabled:cursor-not-allowed has-disabled:opacity-50",
									"motion-safe:hover:scale-110",
									active
										? "text-signal"
										: invalid
											? "text-destructive/30"
											: "text-foreground/15",
								)}
							>
								<input
									type="radio"
									name={name}
									value={star}
									checked={value === star}
									onChange={() => onChange(star)}
									className="sr-only"
								/>
								<span aria-hidden="true">★</span>
								<span className="sr-only">
									{star} de 5 — {label}
								</span>
							</label>
						);
					})}
				</div>

				<span
					aria-hidden="true"
					className={cn(
						"min-w-20 font-mono text-[11px] uppercase tracking-wider",
						preview >= 1 ? "text-foreground" : "text-muted-foreground",
					)}
				>
					{preview >= 1
						? `${preview}/5 · ${SCORE_LABELS[preview - 1]}`
						: "Sem nota"}
				</span>
			</div>
		</fieldset>
	);
}
