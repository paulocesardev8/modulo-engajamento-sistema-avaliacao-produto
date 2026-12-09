-- Migration: avaliações de produto (feedback)
-- Aplicar manualmente no Supabase (SQL Editor) DEPOIS da 0002 (FK para products).

create table if not exists public.products_feedbacks (
  id          text        primary key,                                   -- nanoid gerado na API
  score       int         not null check (score between 1 and 5),
  comment     text        not null check (char_length(comment) between 1 and 1000),
  created_at  timestamptz not null default now(),
  created_by  text        not null references public.accounts(id) on delete cascade,
  product_id  text        not null references public.products(id) on delete cascade
);

-- Listagem da página de detalhes: avaliações de um produto, mais recentes primeiro.
create index if not exists products_feedbacks_product_created_idx
  on public.products_feedbacks (product_id, created_at desc);
