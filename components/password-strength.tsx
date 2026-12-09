"use client";

import { Check, X } from "lucide-react";
import { useMemo } from "react";
import { cn } from "@/lib/utils";

type Rule = { label: string; test: (value: string) => boolean };

const RULES: Rule[] = [
	{ label: "Pelo menos 8 caracteres", test: (v) => v.length >= 8 },
	{ label: "Uma letra maiúscula", test: (v) => /[A-Z]/.test(v) },
	{ label: "Um número", test: (v) => /[0-9]/.test(v) },
	{ label: "Um símbolo (!@#$…)", test: (v) => /[^A-Za-z0-9]/.test(v) },
];

const LEVELS = [
	{ label: "Muito fraca", color: "bg-destructive" },
	{ label: "Fraca", color: "bg-destructive" },
	{ label: "Razoável", color: "bg-yellow-500" },
	{ label: "Boa", color: "bg-lime-500" },
	{ label: "Forte", color: "bg-emerald-500" },
];

export function PasswordStrength({ value }: { value: string }) {
	const { score, passed } = useMemo(() => {
		const passed = RULES.map((rule) => rule.test(value));
		return { score: passed.filter(Boolean).length, passed };
	}, [value]);

	if (!value) return null;

	const level = LEVELS[score];

	return (
		<div className="space-y-2 pt-1">
			<div className="flex gap-1" aria-hidden="true">
				{RULES.map((rule, i) => (
					<div
						key={rule.label}
						className={cn(
							"h-1.5 flex-1 rounded-full transition-colors",
							i < score ? level.color : "bg-muted",
						)}
					/>
				))}
			</div>

			<p className="text-xs text-muted-foreground">
				Força da senha:{" "}
				<span className="font-medium text-foreground">{level.label}</span>
			</p>

			<ul className="space-y-1">
				{RULES.map((rule, i) => (
					<li
						key={rule.label}
						className={cn(
							"flex items-center gap-1.5 text-xs transition-colors",
							passed[i]
								? "text-emerald-600 dark:text-emerald-400"
								: "text-muted-foreground",
						)}
					>
						{passed[i] ? (
							<Check className="size-3.5 shrink-0" />
						) : (
							<X className="size-3.5 shrink-0" />
						)}
						{rule.label}
					</li>
				))}
			</ul>
		</div>
	);
}
