# WearYourDesign — Deployment Guide

Target: Vercel + Neon PostgreSQL. Live URL: `https://wearyourdesign-seven.vercel.app`

## Prerequisites

- Node.js 20+, npm
- Neon PostgreSQL database
- Google OAuth client (Web) with redirect URI `https://<domain>/api/auth/callback/google`

## Environment variables

Set in Vercel → Project → Settings → Environment Variables (and `.env.local` for dev):

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon connection string (pooled host recommended) |
| `AUTH_SECRET` | `openssl rand -base64 32` — session encryption |
| `AUTH_URL` | Canonical site URL, e.g. `https://wearyourdesign-seven.vercel.app` |
| `AUTH_GOOGLE_ID` | Google OAuth client ID |
| `AUTH_GOOGLE_SECRET` | Google OAuth client secret |

Never commit `.env.local`. `.env.example` documents names only.

## First-time setup

```bash
cd wearyourdesign
npm install
# .env.local with the variables above
npx drizzle-kit migrate          # apply migrations 0000–0003
npx tsx scripts/seed-products.ts          # optional: legacy 24-product demo seed
npx tsx scripts/seed-sample-data.ts       # official 300-product catalog
npx tsx scripts/generate-static-catalog.ts # regenerate static fallback after catalog edits
npm run build && npm start
```

## Deploy

```bash
git push origin main   # Vercel auto-deploys
```

Build notes:
- `next build` does **not** need DB access — catalog pages prerender from the static fallback and refresh via ISR (60s) once live.
- The app uses the Neon **WebSocket Pool** driver — works on Vercel Node.js functions; no extra config needed.

## Post-deploy checklist

1. `https://<domain>/api/auth/providers` returns Google provider with correct callback URL.
2. Sign in with Google → row appears in `user` table with `role='customer'`.
3. Grant first admin (SQL, once):
   ```sql
   update "user" set role='admin' where email='you@example.com';
   ```
   All further staff onboarding goes through `/admin/users → Invite staff`.
4. Verify `/admin` loads for the admin and 307-redirects for customers/employees.
5. Check `/products` shows 300 items and a PDP image loads (Unsplash remote pattern).

## Migrations on later changes

```bash
# edit src/lib/db/schema.ts
npx drizzle-kit generate
npx drizzle-kit migrate   # or run the SQL in Neon console / CI
```

Always generate the migration **before** deploying code that depends on new columns.

## Rollback

- Vercel → Deployments → previous deployment → "Instant Rollback".
- DB: Neon supports point-in-time restore (plan-dependent) and `drizzle-kit` migrations are forward-only — take a snapshot before destructive schema changes.
