# WearYourDesign (WYD) — Web Frontend (Phase 1)

Frontend foundation for **WearYourDesign (WYD)**, a premium fashion-tech e-commerce and creative design platform built with Next.js App Router, TypeScript, Tailwind CSS, Lucide React, and Motion for React.

> **Phase 1 scope:** Frontend-only. No backend APIs, databases, authentication, payments, or real file uploads.

## Tech Stack

- **Framework:** Next.js (App Router) with `src/` directory and `@/*` alias
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 with CSS custom property design tokens
- **Fonts:** `Cormorant Garamond` (editorial serif) + `Inter` (sans-serif) via `next/font/google`
- **Icons:** Lucide React
- **Animations:** Motion for React (`MotionConfig reducedMotion="user"`)

## Getting Started

```bash
cd wearyourdesign
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

- `npm run dev` — Start local development server
- `npm run build` — Create production build
- `npm run start` — Serve production build
- `npm run lint` — Run ESLint
- `npm run typecheck` — Run TypeScript type check (`tsc --noEmit`)

## Project Structure

```text
wearyourdesign/
├── public/
│   ├── images/
│   │   ├── hero/         # hero + brand artwork (generated SVGs)
│   │   ├── products/     # 13 product artworks
│   │   ├── categories/   # clothing / accessories / jewellery
│   │   ├── community/    # 6 community design artworks
│   │   ├── branding/
│   │   ├── icons/
│   │   └── fonts/
├── scripts/
│   └── generate-artwork.py  # regenerates all Phase 1 SVG artwork
├── src/
│   ├── app/
│   │   ├── (store)/page.tsx
│   │   ├── design-studio/
│   │   ├── community/
│   │   ├── admin/
│   │   ├── employee/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── not-found.tsx
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── home/
│   │   └── shared/
│   ├── features/
│   ├── data/
│   ├── hooks/
│   ├── lib/
│   ├── types/
│   └── config/
├── .env.example
├── package.json
└── README.md
```

## Milestone Progress

- [x] **Milestone 1:** Project setup, design tokens, typography, and global layout
- [x] **Milestone 2:** Announcement bar, sticky navigation, mobile drawer, and editorial footer (with newsletter)
- [x] **Milestone 3:** Homepage hero, category cards, and editorial sections
- [x] **Milestone 4:** Featured products, product detail pages, INR pricing, badges, wishlist state, and sample catalog
- [x] **Milestone 5:** Design Studio playground, community gallery, brand story, and newsletter UI
- [x] **Milestone 6:** Responsive layouts, Motion animations with reduced-motion support, accessibility pass, and production build verification

Additional Phase 1 surfaces: `/search`, `/wishlist`, `/cart`, `/profile`, `/orders`, `/admin`, `/employee`.

## Unified Frontend Architecture

Single Next.js app serving storefront + account + studio + dashboards.

**Routes:** `/` `/products` `/categories/[slug]` `/product/[slug]` `/search` `/cart` `/checkout` `/wishlist` `/login` `/register` `/profile` (`/account` alias) `/orders` `/orders/[id]` `/design-studio` (`/studio` alias) `/community` `/admin` (+`/admin/products` `/admin/orders` `/admin/users`) `/employee` (+`/employee/orders` `/employee/customization-reviews`).

**Authentication** (Auth.js v5 + Google OAuth + Neon PostgreSQL): `src/lib/auth.ts` configures the Google provider with the Drizzle adapter and database-backed sessions; API routes live at `/api/auth/*`. Schema in `src/lib/db/schema.ts` (`user`, `account`, `session`, `verificationToken` — Auth.js conventions plus `role`/`phone`/timestamps); migrations in `drizzle/` via `drizzle-kit`. Server-side RBAC in `src/middleware.ts`: `/admin/*` → admin, `/employee/*` → employee/admin, `/checkout` `/orders` `/profile` `/account` → any session. `AuthGate` remains as a UX layer; `useAuth()` (`src/features/auth/auth-context.tsx`) is a client facade over `useSession()`. Env vars: `DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` (see `.env.example`). Roles default to `customer` and can only be changed directly in the database.

**Orders** (`src/features/orders/orders-context.tsx`): placed orders persist to localStorage and merge with sample orders; powers `/orders`, `/orders/[id]`, checkout, and the admin/employee tables — one shared source.

## Visual Asset Library & Design Studio

- **Assets:** 56 generated/editorial files under `public/images/` — hero, banners, category, product (clothing/accessories/jewellery incl. front/back/detail mockups), community, branding, illustrations, and studio textures/patterns. All paths are centralized in `src/config/assets.ts` (`ASSETS`); catalog data references them via `image.src` with tonal-gradient fallbacks.
- **Design Studio** (`/design-studio`): Fabric.js canvas editor with left tool palette (products, text, uploads, graphics, patterns, colors, templates), center canvas (zoom/pan, grid, snap guides, printable safe-zone warning), right inspector (position, size, rotation, opacity, color, fonts, layers), top toolbar (undo/redo, save, preview, export, add to bag). Supports front/back views, curved text, image upload (PNG/JPG/SVG), crop presets, layer management, autosave, saved designs (localStorage), and design-aware cart lines.
- **Regenerate artwork:** `python scripts/generate-artwork.py` (Phase 1 SVG generator; JPG campaign assets were added separately).
