import Link from "next/link";
import { Suspense } from "react";
import { AuthBrandMark } from "@/components/auth-brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UserMenu } from "@/components/user-menu";
import { getCurrentUser } from "@/lib/auth/current-user";

/**
 * Cabeçalho da plataforma (layout base).
 * A marca e o toggle entram no static shell; o slot do usuário lê o cookie de
 * sessão e por isso faz streaming atrás de <Suspense> (cacheComponents).
 */
export function SiteHeader() {
	return (
		<header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-md">
			<div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
				<AuthBrandMark href="/" />
				<div className="flex items-center gap-2">
					<ThemeToggle />
					<Suspense fallback={<UserSlotSkeleton />}>
						<UserSlot />
					</Suspense>
				</div>
			</div>
		</header>
	);
}

async function UserSlot() {
	const user = await getCurrentUser();

	if (!user) {
		return (
			<Link href="/auth/sign-in" className={buttonVariants({ size: "lg" })}>
				Entrar
			</Link>
		);
	}

	return <UserMenu user={user} />;
}

function UserSlotSkeleton() {
	return (
		<div
			className="flex items-center gap-2.5 py-1 pr-2 pl-1"
			aria-hidden="true"
		>
			<Skeleton className="size-8 rounded-full" />
			<div className="hidden flex-col gap-1.5 sm:flex">
				<Skeleton className="h-3 w-24" />
				<Skeleton className="h-2.5 w-32" />
			</div>
		</div>
	);
}
