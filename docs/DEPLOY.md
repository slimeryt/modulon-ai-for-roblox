# Deployment checklist

## Vercel

1. Import repo, set root to `modulon-ai-for-roblox`
2. Build: `npm run build -w web`
3. Install: `npm install`
4. Output: Next.js default from `apps/web`

## Environment variables (Vercel)

Set all vars from `apps/web/.env.example`.

## Neon PostgreSQL

1. Create project at [neon.tech](https://neon.tech)
2. Run `packages/db/drizzle/0000_initial.sql` in SQL editor (or `npm run db:migrate` with `DATABASE_URL`)
3. Run `npm run db:seed` if models table empty

## Clerk

1. Create application at [clerk.com](https://clerk.com)
2. Enable Email sign-in
3. Webhook: `user.created` → `https://your-domain/api/webhooks/clerk`

## Stripe

1. Create Creator product ($12/mo recurring)
2. Copy Price ID → `STRIPE_CREATOR_PRICE_ID`
3. Webhook events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`
4. Webhook URL: `https://your-domain/api/webhooks/stripe`

## DeepSeek

1. API key at [platform.deepseek.com](https://platform.deepseek.com)
2. Set `DEEPSEEK_API_KEY`

## Post-deploy

- [ ] Sign up flow works
- [ ] Create project + paste script
- [ ] Chat streams response
- [ ] Model picker shows locked Reasoner on Free
- [ ] Stripe upgrade flow works
- [ ] Terms + Privacy pages live
