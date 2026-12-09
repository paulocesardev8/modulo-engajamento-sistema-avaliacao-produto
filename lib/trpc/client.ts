import { createTRPCReact } from "@trpc/react-query";
import type { AppRouter } from "@/server/trpc/routers/_app";

/**
 * Hooks tRPC tipados para uso no cliente (React).
 */
export const trpc = createTRPCReact<AppRouter>();
