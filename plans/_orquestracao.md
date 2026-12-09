# Orquestração — execução paralela de Sign-In, Home e Feedback

As três features **não são independentes**:

```
sign-in ──(sessão / getCurrentUser)──┐
                                      ├──► feedback
home ─────(tabela products, link)────┘
sign-in ◄──(layout base + home) ────► home   (as duas specs pedem a home)
```

Para rodar os três subagents **ao mesmo tempo** sem conflito, eu (orquestrador) faço uma **Fase 0** curta que fixa os
contratos compartilhados e cria os arquivos-esqueleto. Depois disso, cada agente só mexe nos arquivos que são dele.

---

## Fase 0 — Fundação compartilhada (orquestrador, antes de subir os agents)

1. **Checkpoint git** (opcional, recomendado): o repo ainda não tem commits. Proponho um commit inicial do estado atual
   para termos um ponto de rollback. _Só faço com sua autorização._
2. **Dependências** (evita 3 agents mexendo em `package.json`/`bun.lock` ao mesmo tempo):
   - `bun add jose` (assinatura do cookie de sessão — JWT HS256, padrão do guia de auth do Next).
   - `bunx shadcn add avatar dropdown-menu skeleton textarea separator` (componentes usados pelas três features).
3. **Variáveis de ambiente** em `.env.example` (e você preenche no `.env.local`):
   - `SESSION_SECRET` — string aleatória ≥ 32 chars.
   - `ADMIN_API_KEY` — protege o `POST /api/v1/products` (inserção manual).
4. **Route group da plataforma** (layout base):
   - `app/(platform)/layout.tsx` → `<SiteHeader />` + `<main>{children}</main>`.
   - `app/(platform)/page.tsx` → home esqueleto (título + skeleton). **Remove** `app/page.tsx` (redirect atual para sign-up).
   - `app/auth/**` continua fora do group (telas split-screen, sem header).
5. **Stubs com assinatura final** (os agents implementam/consomem):
   - `lib/auth/session.ts` → `createSession(accountId)`, `getSessionAccountId()`, `deleteSession()` (stub).
   - `lib/auth/current-user.ts` → `getCurrentUser(): Promise<CurrentUser | null>` (stub retornando `null`).

     ```ts
     export type CurrentUser = { id: string; firstName: string; lastName: string; email: string };
     ```
   - `components/site-header.tsx` → header com marca + slot do usuário (stub).
   - `lib/avatar.ts` → `avatarUrl(seed: string)` → `https://api.dicebear.com/9.x/notionists/svg?seed=...` (usado no header e nos comentários).
6. **Metadata** do `app/layout.tsx`: `title: { default: "Sinal", template: "%s · Sinal" }` (hoje está fixo em "Criar conta").

## Fase 1 — Três subagents em paralelo (mesma working tree, propriedade de arquivos exclusiva)

| Agente       | Arquivos que **pode** criar/editar                                                                                                                                                                                       | Migration                            |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------ |
| **sign-in**  | `app/auth/sign-in/**`, `app/api/v1/sign-in/**`, `app/api/v1/sign-out/**`, `lib/auth/**`, `lib/validations/sign-in.ts`, `components/site-header.tsx`, `components/user-menu.tsx`, `app/auth/sign-up/**` (só links)        | —                                    |
| **home**     | `app/(platform)/page.tsx`, `app/api/v1/products/route.ts`, `lib/data/products.ts`, `lib/validations/product.ts`, `components/products/**`, `next.config.ts`, `supabase/migrations/0002_*`, `supabase/seed/products.sql`  | `0002_create_products.sql`           |
| **feedback** | `app/(platform)/products/[id]/**`, `app/api/v1/products/[id]/feedbacks/**`, `lib/data/feedbacks.ts`, `lib/data/product-detail.ts`, `lib/validations/feedback.ts`, `components/feedback/**`, `supabase/migrations/0003_*` | `0003_create_products_feedbacks.sql` |

**Regras para todos os agents**

- Não editar arquivos fora da sua coluna. Se precisar, **reportar ao orquestrador** em vez de editar
  (`globals.css`, `app/layout.tsx`, `package.json`, `components/ui/**` incluídos).
- Não instalar dependências, não rodar `next build`/`next dev` (concorrência no `.next`), não commitar.
- Ler `node_modules/next/dist/docs/` antes de usar API do Next (versão 16.5 com `cacheComponents: true`:
  `cookies()` só atrás de `<Suspense>`, `params` é `Promise`, etc.).
- Validação local: `bunx tsc --noEmit` + `node ./node_modules/@biomejs/biome/bin/biome check <seus arquivos>`.
- Seguir o design system "Instrumento de Sinal" (tokens em `app/globals.css`, Bricolage para display, mono uppercase
  nos rótulos, âmbar `signal` para estrelas/estados ativos). Usar a skill `frontend-design`.
- Entregar no final: lista de arquivos, decisões tomadas, pendências e como testar.

## Fase 2 — Integração e verificação (orquestrador)

1. **Você aplica as migrations** `0002` e `0003` no SQL Editor do Supabase (como foi com a `0001`) e, se quiser, o seed.
2. `bun run lint`, `bunx tsc --noEmit`, `bun run build` (aqui aparecem erros de Suspense/cacheComponents).
3. Testes de API com `curl` (status 200/201/400/401/404 de cada endpoint).
4. Teste E2E no navegador: criar conta → entrar → header com avatar → home com scroll infinito → detalhes →
   avaliar → logout → ver bloco "entre para avaliar".
5. Corrijo integrações quebradas e te entrego um relatório final.

## Decisões que preciso que você confirme (resumo dos 3 planos)

1. **Sessão**: cookie `session` com JWT assinado (`jose`, HS256, httpOnly, 7 dias) — sem Supabase Auth, já que as contas
   estão na nossa tabela `accounts`.
2. **Logout** (`POST /api/v1/sign-out` + item "Sair" no menu do avatar): não está na spec, mas sem ele não dá para testar o
   estado "deslogado". Incluo?
3. **`products.score: boolean`** (spec da home): parece estranho para um sistema de avaliação. Mantenho boolean como está na
   spec, ou troco por algo como `average_score numeric`?
4. **Imagem do produto**: a spec do POST pede imagem, mas a tabela não tem coluna. Proponho `image_url text` (URL, sem upload).
5. **Proteção do `POST /api/v1/products`** com header `x-admin-key` — ok?
6. **Formato do `GET /api/v1/products`**: `{ items: [], nextCursor: null }` (precisa do cursor para o scroll infinito)
   em vez de um array puro.
