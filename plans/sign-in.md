# Plano — Sign-In (Autenticação)

Spec: `specs/sign-in.md` · Depende da Fase 0 (`plans/_orquestracao.md`) · Consumido por: **feedback** (sessão) e **home** (layout/header).

## Objetivo

Pessoa entra com e-mail + senha, recebe uma sessão em cookie e passa a ver seu avatar no cabeçalho da plataforma.

## Interpretação da spec

- "Você não deve" cita sign-up (copiado da spec anterior) → leio como: **nada além de autenticação**.
- "Crie uma nova sessão do Next.js com cookies" → o Next não tem sessão embutida; implemento o padrão _stateless session_
  do guia oficial (`node_modules/next/dist/docs/app/guides/authentication*.md`): JWT assinado em cookie httpOnly.
- "Criar layout base" e "home esqueleto" → feitos na Fase 0 pelo orquestrador; este agente só preenche o header.

## Back-End

### `lib/validations/sign-in.ts`

```ts
signInSchema = z.object({
	email: z.string().trim().toLowerCase().email("E-mail inválido"),
	password: z.string().min(1, "Informe a senha").max(72),
});
```
Compartilhado entre cliente (React-Hook-Form) e API, como no sign-up.

### `lib/auth/session.ts` (`server-only`)

- `createSession(accountId)`: assina JWT `{ sub: accountId }` com `jose` (HS256, `SESSION_SECRET`), expira em 7 dias;
  grava cookie `session` — `httpOnly`, `secure` em produção, `sameSite: "lax"`, `path: "/"`.
- `getSessionAccountId()`: lê `cookies()`, verifica assinatura/expiração; retorna `string | null` (nunca lança).
- `deleteSession()`: apaga o cookie.

### `lib/auth/current-user.ts` (`server-only`) — **contrato usado pelo feedback**

- `getCurrentUser(): Promise<CurrentUser | null>` → busca `id, first_name, last_name, email, active` em `accounts`;
  retorna `null` se sem sessão, conta inexistente ou `active = false`.
- Usar `'use cache: private'` conforme `authentication-with-cache-components.md` (avaliar; se complicar, sem cache).

### `POST /api/v1/sign-in` — `app/api/v1/sign-in/route.ts`

1. JSON inválido → **400** `{ error }`.
2. `signInSchema.safeParse` falhou → **400** `{ error: "Dados inválidos", issues }`.
3. Busca conta por e-mail (`select id, password, active`).
4. `bcrypt.compare`. **Se a conta não existir, comparar contra um hash dummy** para o tempo de resposta não revelar
   quais e-mails existem.
5. Não encontrada / senha errada / inativa → **401** `{ error: "E-mail ou senha inválidos" }` (mensagem única).
6. Sucesso → `createSession(id)` → **200** `{ user: { id, firstName, lastName, email } }`.
7. Erro do Supabase → **500** genérico + `console.error`.

### `POST /api/v1/sign-out` _(pendente de aprovação — ver orquestração, item 2)_

`deleteSession()` → **204**.

## Front-End

### `/auth/sign-in` — `app/auth/sign-in/page.tsx` (+ `sign-in-form.tsx` client)

- Mesmo split-screen do sign-up (painel-instrumento dark com `SignalVisual` à esquerda, formulário à direita),
  mantendo paleta/fontes do design system "Instrumento de Sinal". Copy diferente no painel ("Bem-vindo de volta").
- Formulário RHF + `zodResolver(signInSchema)`, `mode: "onTouched"`: campo e-mail (`autoComplete="email"`), senha com o
  `PasswordInput` existente (`autoComplete="current-password"`), botão com estado de loading e `aria-busy`.
- Erro 401/400/rede → `<Alert variant="destructive">` vermelho no topo do form: "E-mail ou senha inválidos." (genérico).
- Sucesso → `router.replace(next ?? "/")` + `router.refresh()` (para o header re-renderizar com o usuário).
- `?next=/caminho` (contrato com o **feedback**: "Entre para avaliar" manda de volta ao produto). Aceitar só caminhos
  relativos que começam com `/` e não com `//` (evita open redirect).
- Link "Ainda não tem conta? Criar conta" → `/auth/sign-up`. No sign-up, link "Já tenho conta" → `/auth/sign-in`.
- Pessoa já logada abrindo `/auth/sign-in` → redireciona para `/` (dentro de `<Suspense>` por causa do `cookies()`).

### Header — `components/site-header.tsx` + `components/user-menu.tsx`

- Sticky, translúcido (`backdrop-blur`), hairline inferior; marca à esquerda (link para `/`), `ThemeToggle` + slot do usuário à direita.
- Slot do usuário em `<Suspense fallback={<Skeleton circular />}>` → `getCurrentUser()`:
  - **deslogado**: botão "Entrar" → `/auth/sign-in`.
  - **logado**: avatar DiceBear (`avatarUrl(user.id)`) + nome e sobrenome + e-mail (e-mail oculto no mobile);
    `DropdownMenu` com nome/e-mail e item "Sair" (se o logout for aprovado).
- Avatar via `<img>` simples (SVG externo; evita configurar `dangerouslyAllowSVG` no `next/image`).

## Arquivos

Cria: `app/auth/sign-in/page.tsx`, `app/auth/sign-in/sign-in-form.tsx`, `app/api/v1/sign-in/route.ts`,
`app/api/v1/sign-out/route.ts`, `lib/validations/sign-in.ts`, `components/user-menu.tsx`.
Implementa stubs: `lib/auth/session.ts`, `lib/auth/current-user.ts`, `components/site-header.tsx`.
Edita (só links): `app/auth/sign-up/page.tsx`.

## Critérios de aceitação → como verificar

| Critério                                       | Verificação                                                                           |
| ---------------------------------------------- | ------------------------------------------------------------------------------------- |
| Página `/auth/sign-in` com formulário validado | Submeter vazio / e-mail inválido mostra erros inline, nenhuma request sai             |
| Comunica com a API                             | `curl -X POST /api/v1/sign-in` → 200 + `Set-Cookie: session=...; HttpOnly`            |
| 400 / 401                                      | JSON quebrado → 400; senha errada e e-mail inexistente → 401 com **a mesma** mensagem |
| Alert vermelho                                 | Credencial errada mostra Alert destructive                                            |
| Navega para `/`                                | Após login vai para a home e o header mostra avatar + nome + e-mail                   |
| Botão de login quando deslogado                | Sem cookie, header mostra "Entrar"                                                    |

## Riscos

- `cacheComponents: true`: qualquer leitura de `cookies()` fora de `<Suspense>` quebra o build → header e redirect do
  sign-in ficam em boundaries próprios.
- `SESSION_SECRET` ausente → lançar erro claro no servidor (como já faz o `createSupabaseAdmin`).
