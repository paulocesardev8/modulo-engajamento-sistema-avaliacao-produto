import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { avatarUrl } from "@/lib/avatar";
import type { Feedback } from "@/lib/data/feedbacks";
import { Stars } from "./stars";

const relativeFormat = new Intl.RelativeTimeFormat("pt-BR", {
	numeric: "auto",
});
const absoluteFormat = new Intl.DateTimeFormat("pt-BR", {
	dateStyle: "long",
	timeStyle: "short",
	timeZone: "America/Sao_Paulo",
});

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
	["year", 365 * 24 * 60 * 60],
	["month", 30 * 24 * 60 * 60],
	["week", 7 * 24 * 60 * 60],
	["day", 24 * 60 * 60],
	["hour", 60 * 60],
	["minute", 60],
];

/** "há 3 dias", "ontem", "agora mesmo" — sem dependência extra. */
function formatRelative(iso: string, now: number): string {
	const seconds = Math.round((new Date(iso).getTime() - now) / 1000);
	for (const [unit, size] of UNITS) {
		if (Math.abs(seconds) >= size) {
			return relativeFormat.format(Math.trunc(seconds / size), unit);
		}
	}
	return "agora mesmo";
}

export function FeedbackList({
	feedbacks,
	now,
}: {
	feedbacks: Feedback[];
	/** Instante de referência (request time) para as datas relativas. */
	now: number;
}) {
	if (feedbacks.length === 0) {
		return (
			<div className="rounded-xl border border-dashed border-border px-6 py-12 text-center">
				<p className="font-mono text-2xl tracking-[0.3em] text-foreground/15">
					★★★★★
				</p>
				<p className="mt-4 font-display text-lg font-semibold">
					Seja a primeira pessoa a avaliar
				</p>
				<p className="mt-1 text-sm text-muted-foreground">
					Ainda não há avaliações para este produto.
				</p>
			</div>
		);
	}

	return (
		<ol className="divide-y divide-border border-y border-border">
			{feedbacks.map((feedback) => {
				const fullName =
					`${feedback.author.firstName} ${feedback.author.lastName}`.trim();
				const initials =
					`${feedback.author.firstName.charAt(0)}${feedback.author.lastName.charAt(0)}`.toUpperCase();

				return (
					<li key={feedback.id} className="flex gap-4 py-6">
						<Avatar size="lg" className="mt-0.5">
							<AvatarImage src={avatarUrl(feedback.author.id)} alt="" />
							<AvatarFallback className="font-mono text-xs">
								{initials}
							</AvatarFallback>
						</Avatar>

						<article className="min-w-0 flex-1 space-y-2">
							<header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
								<h3 className="font-medium">{fullName}</h3>
								<time
									dateTime={feedback.createdAt}
									title={absoluteFormat.format(new Date(feedback.createdAt))}
									className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground"
								>
									{formatRelative(feedback.createdAt, now)}
								</time>
							</header>
							<Stars value={feedback.score} className="text-sm" />
							<p className="whitespace-pre-line break-words text-pretty leading-relaxed text-foreground/85">
								{feedback.comment}
							</p>
						</article>
					</li>
				);
			})}
		</ol>
	);
}
