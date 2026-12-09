-- Migration: criação da tabela de contas (sign-up)
-- Aplicada manualmente no Supabase (SQL Editor) em 2026-12-09.
-- Este arquivo versiona o schema no repositório — recriar o banco a partir dele.

create table if not exists public.accounts (
  id          text        primary key,          -- nanoid gerado na camada de API
  first_name  text        not null,
  last_name   text        not null,
  email       text        not null unique,       -- único: impede contas duplicadas
  password    text        not null,              -- hash bcrypt (contém o salt embutido)
  salt        text        not null,              -- salt gerado via bcrypt.genSalt()
  active      boolean     not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
