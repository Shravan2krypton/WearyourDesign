# Project Guidance

- The unified frontend lives in `wearyourdesign/` (Next.js 15 + TypeScript + Tailwind v4). All work happens there; there is no separate mobile app.
- Authentication is Auth.js v5 + Google OAuth with Neon PostgreSQL (Drizzle). Secrets live in `wearyourdesign/.env.local` — never commit them.
- Role-based access is enforced server-side in `wearyourdesign/src/middleware.ts`; roles (`customer`/`employee`/`admin`) are only changed directly in the database.
- Run from repo root: `npm run dev`, `npm run build`, `npm run lint`, `npm run typecheck` (all delegate to `wearyourdesign/`).
