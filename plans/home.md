# Plano — Home (listagem de produtos)

Spec: `specs/home.md` · Depende da Fase 0 (`plans/_orquestracao.md`) · Consumido por: **feedback** (tabela `products`, link para detalhes).

## Objetivo

Home pública com todos os produtos, paginada com scroll infinito; cada card mostra imagem, nome (link para detalhes) e descrição.

## Interpretação da spec

- "Criar uma nova **conta** na tabela `products`" → criar a **tabela** `products`.
- `POST /products` → `POST /api/v1/products` (mesmo prefixo versionado dos outros endpoints).
- A spec pede imagem no POST, mas não há coluna → adiciono `image_url text` _(confirmar — orquestração, item 4)_.
- `score: boolean` → mantido como na spec, `default false`, não exibido na UI _(confirmar — item 3)_.
- "Você não deve" cita sign-up (copiado) → leio como: nada além de listagem + inserção manual de produtos.

## Banco — `supabase/migrations/0002_create_products.sql`

```sql
create table if not exists public.products (
  id            text        primary key,              -- nanoid gerado na API
  name          text        not null,
  description   text,
  image_url     text,
  external_link text        not null,
  score         boolean     not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists products_created_at_id_idx on public.products (created_at desc, id desc);
```

- `supabase/seed/products.sql` com ~30 produtos de exemplo (imagens de `picsum.photos` com seed fixo) para testar o scroll.
  Aplicação: manual no SQL Editor do Supabase (mesmo processo da `0001`).

## Back-End

### `lib/validations/product.ts`

- `createProductSchema`: `name` (1–120), `description` (opcional, ≤ 1000), `external_link` (URL http/https),
  `image_url` (URL http/https, opcional).
- `listProductsQuerySchema`: `limit` (1–48, padrão 12), `cursor` (opcional).

### `lib/data/products.ts` (`server-only`)

- `listProducts({ limit, cursor })` → **paginação por cursor (keyset)** em `(created_at desc, id desc)`:
  estável quando produtos novos entram durante o scroll e não degrada como `offset`.
  Busca `limit + 1` linhas para saber se há próxima página. Cursor = base64url de `{ createdAt, id }`.
- Retorna só os campos públicos: `id, name, description, imageUrl, externalLink` (camelCase).

### `GET /api/v1/products` — `app/api/v1/products/route.ts`

- `?limit=12&cursor=...` → **200** `{ items: Product[], nextCursor: string | null }`; sem produtos → `{ items: [], nextCursor: null }`.
- Query/cursor inválido → **400**. Erro do banco → **500**.

### `POST /api/v1/products` (inserção manual)

- Header `x-admin-key` ≠ `ADMIN_API_KEY` → **401** _(confirmar — item 5)_.
- JSON/validação inválidos → **400**. Sucesso → insere com `nanoid()` → **201** `{ product }`.
- Invalida o cache da primeira página (`revalidateTag("products", ...)` — conferir assinatura no Next 16 em `node_modules/next/dist/docs`).
- Exemplo de uso documentado no plano de testes:
  `curl -X POST localhost:3000/api/v1/products -H "x-admin-key: ..." -H "content-type: application/json" -d '{...}'`

## Front-End — `app/(platform)/page.tsx` + `components/products/**`

**Performance (requisito não funcional):** a primeira página é renderizada no servidor dentro de `'use cache'` +
`cacheTag("products")`, então entra no static shell e aparece instantânea; o cliente só busca a partir da 2ª página.

- `page.tsx` (Server): cabeçalho editorial (título em Bricolage, subtítulo, contador mono "N produtos") +
  `<Suspense fallback={<ProductGridSkeleton/>}>` com `<ProductFeed initialPage={...} />`.
- `product-feed.tsx` (Client): `useInfiniteQuery` (React Query, já configurado) com `initialData` da página do servidor,
  `getNextPageParam: (p) => p.nextCursor`. Sentinela com `IntersectionObserver` (`rootMargin: "600px"`) dispara
  `fetchNextPage` antes de chegar ao fim. Também um botão "Carregar mais" como fallback acessível.
- `product-card.tsx`: imagem 4:3 (`<img loading="lazy" decoding="async">`, fallback com inicial do nome em fundo
  ink/teal se não houver imagem ou der erro), nome como `<Link href={`/products/${id}`}>` (área clicável no card todo
  via pseudo-elemento), descrição `line-clamp-2`, ícone de link externo (`target="_blank" rel="noopener noreferrer"`).
  Hover sutil: elevação + borda teal; respeita `prefers-reduced-motion`.
- Grid responsivo: 1 / 2 / 3 / 4 colunas.
- Estados: skeleton (cards cinzas com shimmer) no carregamento, "Você chegou ao fim" ao terminar, estado vazio
  ilustrado ("Nenhum produto ainda"), erro com Alert + "Tentar novamente".
- Página é pública — não lê sessão (o header cuida disso no próprio Suspense).

## Arquivos

Cria: `supabase/migrations/0002_create_products.sql`, `supabase/seed/products.sql`, `app/api/v1/products/route.ts`,
`lib/data/products.ts`, `lib/validations/product.ts`, `components/products/{product-feed,product-card,product-grid-skeleton,empty-state}.tsx`.
Edita: `app/(platform)/page.tsx` (substitui o esqueleto da Fase 0). `next.config.ts` só se necessário.

## Critérios de aceitação → como verificar

| Critério                             | Verificação                                                                             |
| ------------------------------------ | --------------------------------------------------------------------------------------- |
| Home lista todos os produtos         | Com o seed (30 itens, limit 12): rolar carrega 3 páginas e mostra "fim"                 |
| `GET /api/v1/products` → 200 / vazio | `curl` com tabela vazia → `{ items: [], nextCursor: null }`                             |
| Card com título, imagem, descrição   | Inspeção visual + produto sem imagem mostra fallback                                    |
| Clique no nome → detalhes            | Navega para `/products/{id}` (página entregue pelo agente feedback)                     |
| Inserção manual                      | `POST` com key → 201 e o produto aparece no topo da home; sem key → 401; inválido → 400 |

## Riscos

- Interação `'use cache'` + `useInfiniteQuery` (`initialData` precisa ser serializável — datas como string).
- Imagens de domínios arbitrários: uso `<img>` em vez de `next/image` para não abrir `remotePatterns: **` (abuso do otimizador).
