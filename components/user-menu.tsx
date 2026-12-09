"use client";

import { ChevronDown, Loader2, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { CurrentUser } from "@/lib/auth/current-user";
import { avatarUrl } from "@/lib/avatar";

function UserAvatar({ user, size }: { user: CurrentUser; size: number }) {
	return (
		// biome-ignore lint/performance/noImgElement: avatar SVG externo (DiceBear); next/image exigiria dangerouslyAllowSVG + remotePatterns
		<img
			src={avatarUrl(user.id)}
			alt=""
			width={size}
			height={size}
			className="shrink-0 rounded-full bg-muted ring-1 ring-border"
			style={{ width: size, height: size }}
		/>
	);
}

/**
 * Slot do usuário logado no header: avatar DiceBear + nome/sobrenome + e-mail,
 * com menu para encerrar a sessão.
 */
export function UserMenu({ user }: { user: CurrentUser }) {
	const router = useRouter();
	const [isSigningOut, setIsSigningOut] = useState(false);
	const [, startTransition] = useTransition();
	const fullName = `${user.firstName} ${user.lastName}`;

	async function handleSignOut() {
		setIsSigningOut(true);
		try {
			await fetch("/api/v1/sign-out", { method: "POST" });
		} finally {
			startTransition(() => {
				router.push("/");
				router.refresh();
			});
			setIsSigningOut(false);
		}
	}

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				aria-label={`Conta de ${fullName}`}
				className="flex items-center gap-2.5 rounded-full py-1 pr-2 pl-1 text-left outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:bg-muted sm:rounded-lg"
			>
				<UserAvatar user={user} size={32} />
				<span className="hidden min-w-0 flex-col leading-tight sm:flex">
					<span className="max-w-44 truncate text-sm font-medium">
						{fullName}
					</span>
					<span className="max-w-44 truncate font-mono text-[11px] text-muted-foreground">
						{user.email}
					</span>
				</span>
				<ChevronDown className="hidden size-3.5 text-muted-foreground sm:block" />
			</DropdownMenuTrigger>

			<DropdownMenuContent align="end" sideOffset={8} className="w-64">
				<DropdownMenuGroup>
					<DropdownMenuLabel className="flex items-center gap-3 px-2 py-2">
						<UserAvatar user={user} size={40} />
						<span className="flex min-w-0 flex-col">
							<span className="truncate text-sm font-medium text-foreground">
								{fullName}
							</span>
							<span className="truncate font-mono text-[11px] font-normal">
								{user.email}
							</span>
						</span>
					</DropdownMenuLabel>
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				<DropdownMenuItem
					variant="destructive"
					disabled={isSigningOut}
					onClick={handleSignOut}
				>
					{isSigningOut ? <Loader2 className="animate-spin" /> : <LogOut />}
					Sair
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
