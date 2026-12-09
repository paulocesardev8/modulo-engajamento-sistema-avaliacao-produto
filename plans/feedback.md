# Plano — Feedback (avaliações de produto)

Spec: `specs/feedback.md` · Depende da Fase 0 (`plans/_orquestracao.md`) · Consome: **sign-in** (`getCurrentUser`) e **home** (tabela `products`).

## Objetivo

Página `/products/[id]` pública com os dados do produto e todas as avaliações; pessoas logadas podem avaliar (nota 1–5 + comentário),
deslogadas veem um bloco pedindo autenticação.

## Interpretação da spec

- "Cada avaliação deve conter uma **nova** de 1-5" → **nota** de 1 a 5.
- `/products/id` → rota dinâmica `/products/[id]`.
- "Você não deve" cita sign-up (copiado) → leio como: nada além de detalhes + listar/criar avaliações
  (sem editar/excluir avaliação, sem paginação de comentários).

## Como roda em paralelo

- Sessão: usa **apenas** o contrato `getCurrentUser(): Promise<CurrentUser | null>` de `@/lib/auth/current-user`
  (stub da Fase 0; o agente sign-in implementa). Não importa nada de `lib/auth/session.ts` diretamente.
- Produto: lê a tabela `products` com o schema fixado em `plans/home.md` via arquivo próprio
  (`lib/data/product-detail.ts`), sem depender do código do agente home.

## Banco — `supabase/migrations/0003_create_products_feedbacks.sql`

```sql
create table if not exists public.products_feedbacks (
  id          text        primary key,                                   -- nanoid
  score       int         not null check (score between 1 and 5),
  comment     text        not null check (char_length(comment) between 1 and 1000),
  created_at  timestamptz not null default now(),
  created_by  text        not null references public.accounts(id) on delete cascade,
  product_id  text        not null references public.products(id) on delete cascade
);
create index if not exists products_feedbacks_product_created_idx
  on public.products_feedbacks (product_id, created_at desc);
```
Precisa da `0002` aplicada antes (FK para `products`).

## Back-End

### `lib/validations/feedback.ts`

`createFeedbackSchema = z.object({ score: z.number().int().min(1).max(5), comment: z.string().trim().min(1).max(1000) })`

### `lib/data/product-detail.ts` e `lib/data/feedbacks.ts` (`server-only`)

- `getProductById(id)` → produto ou `null`.
- `listFeedbacks(productId)` → avaliações com autor (`accounts(first_name, last_name)` via join do Supabase), mais recentes primeiro.
  Nunca expõe e-mail do autor.
- `getFeedbackSummary(productId)` → média e distribuição 5★→1★ (calculada a partir da lista, sem query extra).

### `POST /api/v1/products/[id]/feedbacks` — `app/api/v1/products/[id]/feedbacks/route.ts`

1. `getCurrentUser()` nulo → **401** `{ error: "Faça login para avaliar" }`.
2. JSON/validação inválidos → **400** `{ error, issues }`.
3. Produto inexistente → **404**.
4. Insere com `id: nanoid()`, `created_by: user.id` (**sempre da sessão**, nunca do body) → **201** `{ feedback }`.
5. Erro do banco → **500**.
   `params` é `Promise` no Next 16 (`await params`).

## Front-End — `app/(platform)/products/[id]/page.tsx` + `components/feedback/**`

Ordem da página (requisito 4): **produto → avaliações → formulário**.

- **Produto** (Server, público): imagem grande, nome em Bricolage, descrição, botão "Visitar produto" (`external_link`,
  nova aba), botão "← Voltar" para a home. `notFound()` se o id não existir (+ `not-found.tsx` no estilo do design system).
- **Resumo** (assinatura visual do design system): nota média grande + barras de distribuição 5★→1★ em âmbar
  (`signal`), reaproveitando a linguagem do `SignalVisual`. Contagem em mono.
- **Lista de avaliações**: avatar DiceBear (`avatarUrl(created_by)`), nome + sobrenome, estrelas âmbar, data relativa
  (`Intl.RelativeTimeFormat("pt-BR")`, sem nova dependência), comentário com quebras preservadas.
  Estado vazio: "Seja a primeira pessoa a avaliar".
- **Bloco de avaliação** em `<Suspense>` (lê sessão):
  - **deslogado** → card com ícone de cadeado, "Entre para deixar sua avaliação", botões "Entrar"
    (`/auth/sign-in?next=/products/{id}`) e "Criar conta".
  - **logado** → `feedback-form.tsx` (Client): RHF + `zodResolver`; seletor de estrelas acessível (radiogroup,
    setas do teclado, hover com preview, rótulos "Péssimo… Excelente"); `Textarea` com contador `0/1000`;
    erro → Alert vermelho; sucesso → limpa o form, toast/estado de sucesso e `router.refresh()` para a nova avaliação
    aparecer na lista e no resumo.

## Arquivos

Cria: `supabase/migrations/0003_create_products_feedbacks.sql`, `app/(platform)/products/[id]/{page,not-found,loading}.tsx`,
`app/api/v1/products/[id]/feedbacks/route.ts`, `lib/data/{product-detail,feedbacks}.ts`, `lib/validations/feedback.ts`,
`components/feedback/{product-hero,feedback-summary,feedback-list,feedback-form,star-rating-input,sign-in-prompt}.tsx`.

## Critérios de aceitação → como verificar

| Critério                                     | Verificação                                                                      |
| -------------------------------------------- | -------------------------------------------------------------------------------- |
| Detalhes mostram produto + avaliações + form | Abrir `/products/{id}` de um produto do seed                                     |
| Deslogado vê bloco de autenticação           | Sem cookie: bloco "Entre para avaliar"; "Entrar" volta para o produto após login |
| Logado avalia 1–5 + comentário               | Enviar → 201, aparece no topo da lista e o resumo atualiza                       |
| Público sem login                            | Lista visível sem cookie; `POST` sem cookie → 401                                |
| Validação                                    | Nota 0/6 ou comentário vazio → 400 (API) e erro inline (cliente)                 |
| Produto inexistente                          | `/products/xyz` → página 404; `POST` → 404                                       |

## Riscos

- Até o agente sign-in terminar, `getCurrentUser()` é stub (`null`) → o fluxo logado só é testável na Fase 2 (integração).
- Header e bloco de avaliação leem a sessão em boundaries separados — ok com `use cache: private`/deduplicação.
