# Product Review & Engagement Platform

A full-stack web app where users sign up, browse products and leave reviews. Every new review triggers an **n8n** automation, and an **AI agent (Mastra + OpenAI)** summarizes what customers are saying about each product.

> Built with Next.js 16 (App Router), tRPC, Supabase (PostgreSQL) and n8n.

## Features

- **Authentication**: sign-up / sign-in with salted password hashes and signed session tokens (`jose`).
- **Product catalog**: product list and product detail pages with loading and not-found states.
- **Reviews**: users rate and comment on products; data is validated end-to-end with Zod.
- **AI review summary**: a Mastra agent (`gpt-4o-mini`) turns all reviews of a product into a short summary shown on the product page.
- **Automations (n8n)**:
  - `nova-avaliacao`: webhook fired on every new review, branching on low scores (≤ 2) so negative feedback can be handled separately.
  - `ofertas-amazon`: scheduled workflow that scrapes an offers page and registers the products through the app's REST API.
- **Type-safe API**: tRPC routers for the UI, plus REST endpoints under `/api/v1` for external integrations.

## Tech stack

| Layer | Tools |
|---|---|
| Front-end | Next.js 16, React 19, Tailwind CSS v4, shadcn/ui, React Hook Form, TanStack Query |
| Back-end | Next.js route handlers, tRPC 11, Zod, bcryptjs, jose |
| Data | Supabase (PostgreSQL) with SQL migrations and seed |
| AI | Mastra, OpenAI |
| Automation | n8n |
| Tooling | TypeScript, Biome, Bun |

## Project structure

```
app/
  (platform)/        # product list and product detail pages
  auth/              # sign-in / sign-up screens
  api/trpc/          # tRPC handler
  api/v1/            # REST endpoints (products, feedbacks, auth)
server/trpc/         # tRPC routers
lib/
  ai/                # Mastra review-summary agent
  integrations/      # n8n webhook client
  supabase/          # database client
supabase/migrations/ # accounts, products, product feedbacks
n8n/workflows/       # exported n8n workflows
docs/, specs/        # architecture notes and feature specs
```

## Getting started

```bash
bun install
cp .env.example .env.local   # fill in Supabase, session secret and OpenAI key
bun dev
```

Open http://localhost:3000.

### Environment variables

| Variable | Purpose |
|---|---|
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Database access (server-side) |
| `SESSION_SECRET` | Signs session tokens (32+ random characters) |
| `OPENAI_API_KEY` | AI review summary (optional: without it the summary is hidden) |
| `N8N_FEEDBACK_WEBHOOK_URL` | n8n webhook notified on each new review (optional) |

### Database

Run the SQL files in `supabase/migrations/` in order (Supabase SQL Editor or CLI), then the seed in `supabase/seed/`.

### n8n

Import the JSON files from `n8n/workflows/` into your n8n instance, activate them and set `N8N_FEEDBACK_WEBHOOK_URL` to the production URL of the webhook node.

## Scripts

| Command | Description |
|---|---|
| `bun dev` | Start the dev server |
| `bun run build` | Production build |
| `bun run lint` | Lint with Biome |
| `bun run format` | Format with Biome |

## Author

**Paulo Cesar**, Front-end Developer & Growth Engineer · [LinkedIn](https://www.linkedin.com/in/paulo-cesar-techmkt/) · [Portfolio](https://portfolio-paulo-nine.vercel.app/)
