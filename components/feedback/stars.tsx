import { cn } from "cn";

/** Estrelas somente leitura (âmbar `signal`). Lidas como "Nota X de 5". */
export function Stars({
	value,
	className,
	emptyClassName = "text-foreground/15",
}: {
	value: number;
	className?: string;
	emptyClassName?: string;
}) {
	const rounded = Math.round(value);
	return (
		<span
			role="img"
			aria-label={`Nota ${value.toLocaleString("pt-BR")} de 5`}
			className={cn("inline-flex gap-0.5 leading-none", className)}
		>
			{[1, 2, 3, 4, 5].map((star) => (
				<span
					key={star}
					aria-hidden="true"
					className={star <= rounded ? "text-signal" : emptyClassName}
				>
					★
				</span>
			))}
		</span>
	);
}
