"use client";

import { Eye, EyeOff } from "lucide-react";
import { forwardRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type PasswordInputProps = React.ComponentProps<typeof Input>;

/**
 * Input de senha com botão para mostrar/ocultar o conteúdo.
 * Encaminha a ref (compatível com o register do React-Hook-Form).
 */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
	function PasswordInput({ className, ...props }, ref) {
		const [visible, setVisible] = useState(false);

		return (
			<div className="relative">
				<Input
					ref={ref}
					type={visible ? "text" : "password"}
					className={cn("pr-10", className)}
					{...props}
				/>
				<button
					type="button"
					onClick={() => setVisible((v) => !v)}
					aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
					className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:text-foreground"
					tabIndex={-1}
				>
					{visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
				</button>
			</div>
		);
	},
);
