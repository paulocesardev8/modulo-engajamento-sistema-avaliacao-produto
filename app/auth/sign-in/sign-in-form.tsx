"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { PasswordInput } from "@/components/password-input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { safeNextPath } from "@/lib/auth/safe-next-path";
import { type SignInInput, signInSchema } from "@/lib/validations/sign-in";

const labelClass =
	"font-mono text-[11px] uppercase tracking-wider text-muted-foreground";

const INVALID_CREDENTIALS = "E-mail ou senha inválidos.";
const UNAVAILABLE = "Não foi possível entrar agora. Tente novamente.";

async function signIn(data: SignInInput) {
	let response: Response;
	try {
		response = await fetch("/api/v1/sign-in", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(data),
		});
	} catch {
		throw new Error(UNAVAILABLE);
	}

	// Mensagem genérica: nunca dizer se o erro foi no e-mail ou na senha.
	if (response.status === 400 || response.status === 401) {
		throw new Error(INVALID_CREDENTIALS);
	}
	if (!response.ok) {
		throw new Error(UNAVAILABLE);
	}
}

export function SignInForm() {
	const router = useRouter();

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<SignInInput>({
		resolver: zodResolver(signInSchema),
		mode: "onTouched",
		defaultValues: { email: "", password: "" },
	});

	const mutation = useMutation({
		mutationFn: signIn,
		onSuccess: () => {
			// Lido no momento do submit (evita useSearchParams + Suspense no static shell).
			const next = safeNextPath(
				new URLSearchParams(window.location.search).get("next"),
			);
			router.replace(next);
			router.refresh(); // header re-renderiza com o usuário logado
		},
	});

	const isPending = mutation.isPending || mutation.isSuccess;

	return (
		<div className="space-y-8">
			{mutation.isError && (
				<Alert variant="destructive">
					<AlertTitle>Não foi possível entrar</AlertTitle>
					<AlertDescription>{mutation.error.message}</AlertDescription>
				</Alert>
			)}

			<form
				onSubmit={handleSubmit((data) => mutation.mutate(data))}
				className="space-y-5"
				noValidate
			>
				<div className="space-y-1.5">
					<Label htmlFor="email" className={labelClass}>
						E-mail
					</Label>
					<Input
						id="email"
						type="email"
						inputMode="email"
						autoComplete="email"
						autoFocus
						aria-invalid={!!errors.email}
						aria-describedby={errors.email ? "email-error" : undefined}
						{...register("email")}
					/>
					{errors.email && (
						<p id="email-error" className="text-sm text-destructive">
							{errors.email.message}
						</p>
					)}
				</div>

				<div className="space-y-1.5">
					<Label htmlFor="password" className={labelClass}>
						Senha
					</Label>
					<PasswordInput
						id="password"
						autoComplete="current-password"
						aria-invalid={!!errors.password}
						aria-describedby={errors.password ? "password-error" : undefined}
						{...register("password")}
					/>
					{errors.password && (
						<p id="password-error" className="text-sm text-destructive">
							{errors.password.message}
						</p>
					)}
				</div>

				<Button
					type="submit"
					className="w-full"
					disabled={isPending}
					aria-busy={isPending}
				>
					{isPending && <Loader2 className="size-4 animate-spin" />}
					{isPending ? "Entrando..." : "Entrar"}
				</Button>
			</form>

			<p className="text-center text-sm text-muted-foreground">
				Ainda não tem conta?{" "}
				<Link
					href="/auth/sign-up"
					className="font-medium text-primary underline-offset-4 hover:underline"
				>
					Criar conta
				</Link>
			</p>
		</div>
	);
}
