# WearYourDesign (WYD)

A premium fashion-tech platform — one product delivered as **two apps** in a single repo:

| Folder | Stack | Target |
|---|---|---|
| `wearyourdesign/` | Next.js 15 (App Router), TypeScript, Tailwind CSS v4 | Website |
| `expo/` | Expo / React Native (Expo Router), NativeWind, TypeScript | iOS, Android, and Expo web |

> **Phase 1 scope:** Frontend-only. Local sample content — no backend APIs, accounts, payments, or real uploads.

## Getting Started

From the repo root (requires Node.js 20+ and npm):

```bash
npm run dev:web      # Next.js website  -> http://localhost:3000
npm run dev:mobile   # Expo app        -> scan QR / press w / i / a
```

### All root commands

- `npm run dev` / `dev:web` — website dev server
- `npm run dev:mobile` — Expo dev server (mobile + web)
- `npm run build` — build **both** apps
- `npm run build:web` / `build:mobile` — build one app
- `npm run start` — serve the website production build
- `npm run lint` / `npm run typecheck` — check both apps

### Working inside each app

```bash
cd wearyourdesign && npm install && npm run dev   # website (Next.js)
cd expo           && npm install && npm run dev   # mobile  (Expo)
```

## Project layout

```text
├── package.json          # unified scripts (runs both apps)
├── wearyourdesign/       # Next.js website
│   └── src/app/          # App Router pages: (store), design-studio,
│                         # community, admin, employee
└── expo/                 # Expo Router mobile app (iOS/Android/web)
    ├── app/              # file-based routes
    ├── components/       # native + ui components (platform variants)
    └── lib/              # theme, motion, haptics, utils
```

## Website details (`wearyourdesign/`)

- Editorial fashion-tech storefront foundation; design tokens in `src/config/site.ts` and `src/app/globals.css`
- Fonts: Cormorant Garamond + Inter via `next/font`
- Route groups scaffolded for store, design-studio, community, admin, employee
- See `wearyourdesign/README.md` for milestone progress

## Mobile app details (`expo/`)

- Built with [Lovable](https://lovable.dev) — continue in the
  [Lovable editor](https://lovable.dev/projects/9ce7b305-9e70-43af-a94d-55d3e18bd614)
  (changes sync back to this repo).
- Expo Router file-based routing, NativeWind/Tailwind styling, platform-specific
  component variants (`*.ios.tsx`, `*.android.tsx`, `*.web.tsx`)
- Web export: `cd expo && npm run build` (outputs `dist/`)
