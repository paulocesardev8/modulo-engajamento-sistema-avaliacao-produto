import { cn } from "@/lib/utils";

/**
 * Traço de "sinal" usado nos estados da listagem:
 * - `live`: ponto âmbar pulsando (buscando mais produtos);
 * - `flat`: linha reta terminando no ponto (fim do catálogo / catálogo vazio).
 */
export function SignalTrace({
	variant,
	className,
}: {
	variant: "live" | "flat";
	className?: string;
}) {
	return (
		<span
			aria-hidden="true"
			className={cn("flex w-full items-center gap-0", className)}
		>
			<span className="h-px flex-1 bg-gradient-to-r from-transparent to-border" />
			<span className="relative flex size-2.5 items-center justify-center">
				{variant === "live" && (
					<span className="absolute inline-flex size-full animate-ping rounded-full bg-signal/60 motion-reduce:animate-none" />
				)}
				<span className="relative inline-flex size-2 rounded-full bg-signal" />
			</span>
			<span className="h-px flex-1 bg-gradient-to-l from-transparent to-border" />
		</span>
	);
}
