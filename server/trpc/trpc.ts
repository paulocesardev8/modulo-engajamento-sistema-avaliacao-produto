import { initTRPC } from "@trpc/server";

/**
 * Inicialização base do tRPC. O contexto pode crescer no futuro
 * (sessão do usuário, client do Supabase, etc.).
 */
const t = initTRPC.create();

export const router = t.router;
export const publicProcedure = t.procedure;
export const createCallerFactory = t.createCallerFactory;
