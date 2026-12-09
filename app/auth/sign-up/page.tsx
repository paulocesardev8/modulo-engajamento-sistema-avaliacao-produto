"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { PasswordInput } from "@/components/password-input";
import { PasswordStrength } from "@/components/password-strength";
import { SignalVisual } from "@/components/signal-visual";
import { ThemeToggle } from "@/components/theme-toggle";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type SignUpInput, signUpSchema } from "@/lib/validations/sign-up";

const labelClass =
	"font-mono text-[11px] uppercase tracking-wider text-muted-foreground";

async function createAccount(data: SignUpInput) {
	const response = await fetch("/api/v1/sign-up", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(data),
	});

	if (!response.ok) {
		const payload = (await response.json().catch(() => null)) as {
			error?: string;
		} | null;
		throw new Error(payload?.error ?? "Não foi possível criar a conta");
	}

	return response.json();
}

function BrandMark() {
	return (
		<div className="flex items-center gap-2.5">
			<span className="flex size-8 items-center justify-center rounded-md bg-signal font-mono text-base leading-none text-signal-foreground">
				★
			</span>
			<span className="font-display text-base font-semibold">
				Módulo de Engajamento
			</span>
		</div>
	);
}

export default function SignUpPage() {
	const router = useRouter();

	const {
		register,
		handleSubmit,
		watch,
		formState: { errors },
	} = useForm<SignUpInput>({
		resolver: zodResolver(signUpSchema),
		mode: "onTouched",
		defaultValues: {
			firstName: "",
			lastName: "",
			email: "",
			password: "",
			confirmPassword: "",
		},
	});

	const mutation = useMutation({
		mutationFn: createAccount,
		onSuccess: () => router.push("/auth/sign-up/success"),
	});

	const passwordValue = watch("password");

	return (
		<main className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
			{/* Painel-instrumento (desktop): prenuncia o produto */}
			<aside className="relative hidden flex-col justify-between overflow-hidden bg-[#0b0f14] p-12 text-white lg:flex">
				<div
					aria-hidden="true"
					className="absolute -left-20 -top-24 size-80 rounded-full bg-signal/15 blur-[90px]"
				/>
				<BrandMark />

				<div className="relative space-y-10">
					<div className="space-y-4">
						<p className="font-mono text-[11px] uppercase tracking-[0.22em] text-signal">
							Sistema de avaliação de produto
						</p>
						<h2 className="text-balance font-display text-[2.5rem] font-semibold leading-[1.05]">
							Leia o sinal por trás de cada avaliação.
						</h2>
						<p className="max-w-sm text-pretty text-sm leading-relaxed text-white/60">
							Transforme notas, comentários e engajamento em leitura clara de
							como o seu produto é recebido.
						</p>
					</div>

					<SignalVisual />
				</div>

				<p className="relative font-mono text-[11px] uppercase tracking-wider text-white/40">
					© 2026 Módulo de Engajamento
				</p>
			</aside>

			{/* Painel do formulário */}
			<div className="relative flex items-center justify-center p-6 sm:p-10 lg:border-l lg:border-border">
				<div className="absolute right-4 top-4">
					<ThemeToggle />
				</div>

				<div className="w-full max-w-sm space-y-8">
					{/* Marca compacta no mobile (onde o painel não aparece) */}
					<div className="lg:hidden">
						<BrandMark />
					</div>

					<header className="space-y-2">
						<h1 className="font-display text-3xl font-semibold tracking-tight">
							Criar conta
						</h1>
						<p className="text-sm text-muted-foreground">
							Comece a medir o engajamento do seu produto.
						</p>
					</header>

					{mutation.isError && (
						<Alert variant="destructive">
							<AlertTitle>Não foi possível criar a conta</AlertTitle>
							<AlertDescription>{mutation.error.message}</AlertDescription>
						</Alert>
					)}

					<form
						onSubmit={handleSubmit((data) => mutation.mutate(data))}
						className="space-y-5"
						noValidate
					>
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<div className="space-y-1.5">
								<Label htmlFor="firstName" className={labelClass}>
									Primeiro nome
								</Label>
								<Input
									id="firstName"
									autoComplete="given-name"
									autoFocus
									aria-invalid={!!errors.firstName}
									aria-describedby={
										errors.firstName ? "firstName-error" : undefined
									}
									{...register("firstName")}
								/>
								{errors.firstName && (
									<p id="firstName-error" className="text-sm text-destructive">
										{errors.firstName.message}
									</p>
								)}
							</div>

							<div className="space-y-1.5">
								<Label htmlFor="lastName" className={labelClass}>
									Sobrenome
								</Label>
								<Input
									id="lastName"
									autoComplete="family-name"
									aria-invalid={!!errors.lastName}
									aria-describedby={
										errors.lastName ? "lastName-error" : undefined
									}
									{...register("lastName")}
								/>
								{errors.lastName && (
									<p id="lastName-error" className="text-sm text-destructive">
										{errors.lastName.message}
									</p>
								)}
							</div>
						</div>

						<div className="space-y-1.5">
							<Label htmlFor="email" className={labelClass}>
								E-mail
							</Label>
							<Input
								id="email"
								type="email"
								autoComplete="email"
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
								autoComplete="new-password"
								aria-invalid={!!errors.password}
								aria-describedby={
									errors.password ? "password-error" : undefined
								}
								{...register("password")}
							/>
							{errors.password && (
								<p id="password-error" className="text-sm text-destructive">
									{errors.password.message}
								</p>
							)}
							<PasswordStrength value={passwordValue} />
						</div>

						<div className="space-y-1.5">
							<Label htmlFor="confirmPassword" className={labelClass}>
								Confirmar senha
							</Label>
							<PasswordInput
								id="confirmPassword"
								autoComplete="new-password"
								aria-invalid={!!errors.confirmPassword}
								aria-describedby={
									errors.confirmPassword ? "confirmPassword-error" : undefined
								}
								{...register("confirmPassword")}
							/>
							{errors.confirmPassword && (
								<p
									id="confirmPassword-error"
									className="text-sm text-destructive"
								>
									{errors.confirmPassword.message}
								</p>
							)}
						</div>

						<Button
							type="submit"
							className="w-full"
							disabled={mutation.isPending}
						>
							{mutation.isPending && (
								<Loader2 className="size-4 animate-spin" />
							)}
							{mutation.isPending ? "Criando conta..." : "Criar conta"}
						</Button>
					</form>

					<p className="text-center text-sm text-muted-foreground">
						Já tem conta?{" "}
						<Link
							href="/auth/sign-in"
							className="font-medium text-primary underline-offset-4 hover:underline"
						>
							Entrar
						</Link>
					</p>
				</div>
			</div>
		</main>
	);
}
