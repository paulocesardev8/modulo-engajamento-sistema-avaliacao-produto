import { publicProcedure, router } from "../trpc";

/**
 * Router raiz do tRPC. Por enquanto só expõe um health check;
 * novas funcionalidades (ex.: perfil, avaliações) entram aqui.
 * O sign-up usa um Route Handler REST dedicado (/api/v1/sign-up).
 */
export const appRouter = router({
	health: publicProcedure.query(() => ({ status: "ok" as const })),
});

export type AppRouter = typeof appRouter;
