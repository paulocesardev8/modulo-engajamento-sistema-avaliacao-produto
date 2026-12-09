import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";

export default function SignUpSuccessPage() {
	return (
		<main className="relative flex min-h-screen items-center justify-center p-4">
			<div className="absolute right-4 top-4">
				<ThemeToggle />
			</div>

			<Card className="w-full max-w-md text-center">
				<CardHeader className="items-center">
					<div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
						<CheckCircle2 className="size-8" />
					</div>
					<CardTitle className="font-display text-2xl">Conta criada!</CardTitle>
					<CardDescription>
						Sua conta foi criada com sucesso. Já pode começar a usar a
						plataforma.
					</CardDescription>
				</CardHeader>
				<CardContent className="flex flex-col gap-2">
					<Link
						href="/auth/sign-in"
						className={buttonVariants({ className: "w-full" })}
					>
						Entrar
					</Link>
					<Link
						href="/auth/sign-up"
						className={buttonVariants({
							variant: "ghost",
							className: "w-full",
						})}
					>
						Criar outra conta
					</Link>
				</CardContent>
			</Card>
		</main>
	);
}
