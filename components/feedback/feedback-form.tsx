"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
	type CreateFeedbackInput,
	createFeedbackSchema,
	FEEDBACK_COMMENT_MAX,
} from "@/lib/validations/feedback";
import { StarRatingInput } from "./star-rating-input";

const labelClass =
	"font-mono text-[11px] uppercase tracking-wider text-muted-foreground";

type FeedbackFormProps = {
	productId: string;
	author: { firstName: string; lastName: string; avatarUrl: string };
};

async function createFeedback(productId: string, data: CreateFeedbackInput) {
	const response = await fetch(
		`/api/v1/products/${encodeURIComponent(productId)}/feedbacks`,
		{
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(data),
		},
	);

	if (!response.ok) {
		const payload = (await response.json().catch(() => null)) as {
			error?: string;
		} | null;
		throw new Error(payload?.error ?? "Não foi possível enviar a avaliação");
	}

	return response.json();
}

export function FeedbackForm({ productId, author }: FeedbackFormProps) {
	const router = useRouter();
	const [published, setPublished] = useState(false);

	const {
		register,
		control,
		handleSubmit,
		reset,
		watch,
		formState: { errors },
	} = useForm<CreateFeedbackInput>({
		resolver: zodResolver(createFeedbackSchema),
		mode: "onTouched",
		defaultValues: { score: 0, comment: "" },
	});

	const mutation = useMutation({
		mutationFn: (data: CreateFeedbackInput) => createFeedback(productId, data),
		onSuccess: () => {
			reset();
			setPublished(true);
			// Re-renderiza os Server Components: a avaliação entra na lista e no resumo.
			router.refresh();
		},
	});

	const commentLength = watch("comment")?.length ?? 0;
	const initials =
		`${author.firstName.charAt(0)}${author.lastName.charAt(0)}`.toUpperCase();

	return (
		<div className="rounded-xl border border-border bg-card p-6 sm:p-7">
			<header className="flex items-center gap-3">
				<Avatar size="lg">
					<AvatarImage src={author.avatarUrl} alt="" />
					<AvatarFallback className="font-mono text-xs">
						{initials}
					</AvatarFallback>
				</Avatar>
				<div>
					<h2 className="font-display text-xl font-semibold">
						Deixe sua avaliação
					</h2>
					<p className="text-sm text-muted-foreground">
						Publicando como {author.firstName} {author.lastName}
					</p>
				</div>
			</header>

			<form
				onSubmit={handleSubmit((data) => {
					setPublished(false);
					mutation.mutate(data);
				})}
				className="mt-6 space-y-5"
				noValidate
			>
				{mutation.isError && (
					<Alert variant="destructive">
						<AlertTitle>Não foi possível publicar a avaliação</AlertTitle>
						<AlertDescription>{mutation.error.message}</AlertDescription>
					</Alert>
				)}

				{published && !mutation.isError && (
					<output className="flex items-center gap-2 rounded-lg border border-primary/30 bg-accent px-3 py-2 text-sm text-accent-foreground">
						<CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
						Avaliação publicada. Obrigado por contribuir!
					</output>
				)}

				<div className="space-y-2">
					<Controller
						control={control}
						name="score"
						render={({ field }) => (
							<StarRatingInput
								legend="Sua nota"
								legendClassName={labelClass}
								value={field.value}
								onChange={(value) => {
									setPublished(false);
									field.onChange(value);
								}}
								onBlur={field.onBlur}
								disabled={mutation.isPending}
								invalid={!!errors.score}
								describedBy={errors.score ? "score-error" : undefined}
							/>
						)}
					/>
					{errors.score && (
						<p id="score-error" className="text-sm text-destructive">
							{errors.score.message}
						</p>
					)}
				</div>

				<div className="space-y-1.5">
					<div className="flex items-baseline justify-between gap-4">
						<Label htmlFor="comment" className={labelClass}>
							Comentário
						</Label>
						<span
							id="comment-count"
							className={`font-mono text-[11px] tabular-nums ${
								commentLength > FEEDBACK_COMMENT_MAX
									? "text-destructive"
									: "text-muted-foreground"
							}`}
						>
							{commentLength}/{FEEDBACK_COMMENT_MAX}
						</span>
					</div>
					<Textarea
						id="comment"
						rows={4}
						placeholder="O que funcionou bem? O que poderia melhorar?"
						className="min-h-28"
						disabled={mutation.isPending}
						aria-invalid={!!errors.comment}
						aria-describedby={
							errors.comment ? "comment-error comment-count" : "comment-count"
						}
						{...register("comment", {
							onChange: () => setPublished(false),
						})}
					/>
					{errors.comment && (
						<p id="comment-error" className="text-sm text-destructive">
							{errors.comment.message}
						</p>
					)}
				</div>

				<Button
					type="submit"
					size="lg"
					className="w-full px-4 sm:w-auto"
					disabled={mutation.isPending}
				>
					{mutation.isPending && <Loader2 className="size-4 animate-spin" />}
					{mutation.isPending ? "Publicando..." : "Publicar avaliação"}
				</Button>
			</form>
		</div>
	);
}
