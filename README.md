# Modulon for Roblox

AI-powered Roblox game development coach — debug Luau, review design, balance economies, improve retention.

## Stack

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, shadcn-style UI, Lucide, Framer Motion
- **Auth:** Clerk
- **Database:** PostgreSQL + Drizzle ORM
- **AI:** DeepSeek (Flash + Reasoner), model picker with plan gating
- **Billing:** Stripe

## Monorepo structure

```
modulon-ai-for-roblox/
├── apps/web/           # Next.js SaaS app
├── packages/
│   ├── db/             # Drizzle schema + migrations
│   ├── ai/             # Prompts, models, providers
│   └── shared/         # Zod schemas, plan limits
└── studio-plugin/      # Phase 2 (stub)
```

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

Copy `apps/web/.env.example` to `apps/web/.env.local` and fill in:

- `DATABASE_URL` — Neon/Supabase PostgreSQL connection string
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY`
- `CLERK_WEBHOOK_SECRET`
- `DEEPSEEK_API_KEY`
- `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` / `STRIPE_CREATOR_PRICE_ID`
- `NEXT_PUBLIC_APP_URL` — e.g. `http://localhost:3000`

### 3. Database

```bash
# Generate migration (requires DATABASE_URL)
npm run db:generate

# Apply migration
npm run db:migrate

# Seed AI models
npm run db:seed
```

### 4. Run dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy (Vercel + Neon)

1. Create a Neon PostgreSQL database
2. Deploy `apps/web` to Vercel (root directory: `apps/web` or monorepo with build command `cd ../.. && npm run build -w web`)
3. Set all env vars in Vercel
4. Run migrations against production DB
5. Configure Clerk webhook → `https://your-domain/api/webhooks/clerk`
6. Configure Stripe webhook → `https://your-domain/api/webhooks/stripe`

## Legal

Modulon for Roblox is **not affiliated** with Roblox Corporation.
