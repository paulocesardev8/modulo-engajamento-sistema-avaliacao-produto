"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { httpBatchLink } from "@trpc/client";
import { useState } from "react";
import { ThemeProvider } from "@/app/theme-provider";
import { trpc } from "@/lib/trpc/client";

/**
 * Provedores globais do cliente: tema (next-themes) + React Query + tRPC.
 * Envolve toda a aplicação no layout raiz.
 */
export function Providers({ children }: { children: React.ReactNode }) {
	const [queryClient] = useState(() => new QueryClient());
	const [trpcClient] = useState(() =>
		trpc.createClient({
			links: [httpBatchLink({ url: "/api/trpc" })],
		}),
	);

	return (
		<ThemeProvider
			attribute="class"
			defaultTheme="system"
			enableSystem
			disableTransitionOnChange
		>
			<trpc.Provider client={trpcClient} queryClient={queryClient}>
				<QueryClientProvider client={queryClient}>
					{children}
				</QueryClientProvider>
			</trpc.Provider>
		</ThemeProvider>
	);
}
