-- Migration: criação da tabela de produtos (home / listagem)
-- Aplicar manualmente no Supabase (SQL Editor), como a 0001.
-- Este arquivo versiona o schema no repositório — recriar o banco a partir dele.
--
-- Contrato de colunas consumido também pela feature de feedback (detalhes do produto):
-- NÃO renomear colunas sem alinhar com ela.

create table if not exists public.products (
  id            text        primary key,              -- nanoid gerado na camada de API
  name          text        not null,
  description   text,                                 -- opcional
  image_url     text,                                 -- URL http(s) da imagem (sem upload)
  external_link text        not null,                 -- site/loja do produto
  score         boolean     not null default false,   -- definido na spec; ainda sem uso na UI
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Paginação por cursor (keyset) da home: order by created_at desc, id desc.
create index if not exists products_created_at_id_idx
  on public.products (created_at desc, id desc);
