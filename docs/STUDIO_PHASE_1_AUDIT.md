# WearYourDesign (WYD) — Studio Phase 1 Architecture Audit

**Date:** 2026-12-21  
**Scope:** Complete pre-implementation audit of the existing WearYourDesign repository prior to building the Blender-inspired Phase 1 Professional 3D + 2D Product Design Studio.

---

## 1. Repository & Folder Structure

The repository is already consolidated around a single unified Next.js application in `wearyourdesign/`:

- **Root (`/`):**
  - `package.json`: Root script proxies (`dev`, `build`, `start`, `lint`, `typecheck`) delegating to `wearyourdesign/`.
  - `AGENTS.md`: Project guidance specifying `wearyourdesign/` as the unified frontend (Next.js 15 + TypeScript + Tailwind v4), Auth.js v5 + Google OAuth + Neon PostgreSQL (Drizzle), and `wearyourdesign/src/middleware.ts` for RBAC.
  - `WearYourDesign_Product_Sample_Data/`: Reference sample data directory.
  - `wearyourdesign/`: The active unified Next.js 15 App Router application (no separate `website/` or `expo/` app exists in the current tree; `src/app/` houses all storefront, studio, auth, legal, account, employee, and admin routes).

---

## 2. Existing Routes & Entry Points

### Public & Storefront (`wearyourdesign/src/app/(store)/` & root routes)
- `/` — Storefront homepage (Hero, Featured Categories, Collection Banner, Featured Products, Studio CTA, Community Showcase, Brand Story).
- `/clothing`, `/accessories`, `/jewellery`, `/categories/[slug]`, `/products` — Category and catalog browsing backed by `src/lib/catalog.ts` (Neon PostgreSQL with static fallback).
- `/product/[slug]` — SSG product detail pages with size/color selection, wishlist, add-to-bag, and Studio deep-links (`/design-studio?product=<slug>`).
- `/search`, `/wishlist`, `/cart`, `/checkout` — Search, saved wishlist, shopping bag (supporting custom Studio previews and fees), and checkout.
- `/community` — Community design gallery with remix links.
- `/privacy`, `/terms` — Public legal pages with configurable document versions (`TERMS_VERSION`, `PRIVACY_VERSION`).

### Authentication & Onboarding
- `/login`, `/register` — Auth.js Google OAuth entry points (`src/components/auth/auth-form.tsx`) with mandatory signup consent checkbox.
- `/consent` — Post-Google OAuth consent gate (`src/components/auth/consent-form.tsx`).
- `/access-denied`, `/invite/[token]` — RBAC denial and staff invitation acceptance.

### Studio
- `/design-studio` — Existing 2D Fabric.js v7 customization workspace (`src/components/design-studio/design-studio-app.tsx`).
- `/studio` — Redirects to `/design-studio`.

### Customer, Employee & Admin
- `/account`, `/profile`, `/orders`, `/orders/[id]` — Customer account, saved designs, and order tracking.
- `/employee`, `/employee/orders`, `/employee/customization-reviews` — Staff operations and customization feasibility review queue.
- `/admin`, `/admin/users`, `/admin/products`, `/admin/orders`, `/admin/audit-logs` — Admin management dashboards.

---

## 3. Existing APIs, Auth & Database Models

### Authentication & RBAC
- **Auth.js v5 (`next-auth@^5.0.0-beta.32`)** configured in `wearyourdesign/src/lib/auth.ts` with `@auth/drizzle-adapter` and Google OAuth (`database` session strategy).
- **Middleware (`wearyourdesign/src/middleware.ts`):** Node runtime RBAC + consent gate enforcing `/admin/*` (`admin`), `/employee/*` (`employee` | `admin`), account routes, and `/consent` for unconsented signed-in users.
- **API Guards (`wearyourdesign/src/lib/api.ts`):** `getApiUser()`, `requireActiveUser()`, `requireUser()`, `requireRole()`.

### Neon PostgreSQL Schema (`wearyourdesign/src/lib/db/schema.ts`)
- Auth tables: `user`, `account`, `session`, `verificationToken`.
- Commerce tables: `products`, `addresses`, `designs` (`id`, `userId`, `title`, `productId`, `productName`, `totalPrice`, `payload` jsonb, `createdAt`, `updatedAt`), `orders`, `order_items` (with `snapshot` jsonb).
- RBAC & Compliance tables: `user_profiles`, `employee_profiles`, `invitations`, `user_consents`, `audit_logs`.

### Existing API Endpoints (`wearyourdesign/src/app/api/`)
- `/api/auth/[...nextauth]` — Auth.js handlers.
- `/api/consent` — `GET`, `POST` legal consent persistence.
- `/api/products` — `GET` public catalog feed.
- `/api/designs` — `GET`, `POST`, `DELETE` user-scoped saved designs (`requireUser()`).
- `/api/orders`, `/api/addresses`, `/api/profile`, `/api/invitations/accept`.
- `/api/admin/*`, `/api/employee/*`.

---

## 4. Dependencies & Baseline

- **Installed:** `next@^15.3.3`, `react@^19.1.0`, `tailwindcss@^4.1.8`, `lucide-react@^0.511.0`, `motion@^12.16.0`, `fabric@^7.4.0`, `next-auth@^5.0.0-beta.32`, `drizzle-orm@^0.45.4`, `@neondatabase/serverless@^1.2.2`, `zod@^3.25.76`.
- **Missing for Phase 1 3D Studio:** `zustand`, `three`, `@types/three`, `@react-three/fiber`, `@react-three/drei`.
- **Baseline Check:** `npm run typecheck`, `npm run lint`, and `npm run build` all pass on the baseline (`346/346` routes).

---

## 5. Identified Technical Issues & Consolidation Strategy

1. **Consolidation Status:** The repository is already unified in `wearyourdesign/`. No destructive folder deletion is needed. `/studio` redirects to `/design-studio` and will continue to do so.
2. **Existing 2D Studio vs. New 3D Workstation:** `wearyourdesign/src/components/design-studio/design-studio-app.tsx` is a working 2D Fabric.js v7 editor integrated with `/api/designs`, `SavedDesignsProvider`, and `CartProvider`. Rather than deleting it, we will wrap and preserve it as the **2D Artwork Editor** mode inside the new Blender-inspired **3D + 2D Studio Workstation** (`src/studio/`), sharing the same design project ID, save pipeline, and cart integration.
3. **3D Dependencies & React 19 Compatibility:** React 19 is installed (`19.1.0`). `@react-three/fiber@^9` and `@react-three/drei@^10` support React 19; we will install compatible versions and dynamically import (`next/dynamic` with `ssr: false`) the 3D WebGL viewport behind an ErrorBoundary so SSR and non-WebGL environments never break.
4. **Catalog Integration:** Left sidebar product & category selectors will load real products from `/api/products` (with static catalog fallback) and merge them with structured 3D component/fabric/UV-zone configurations in `src/studio/config/product-configs.ts`.

---

## 6. Proposed Implementation Plan & File Map

- **Dependencies to add:** `zustand`, `three`, `@types/three`, `@react-three/fiber`, `@react-three/drei`.
- **New `wearyourdesign/src/studio/` module:**
  - `types/index.ts` — Garment categories, component configs, fabric/material presets, layer types, 2D/3D states, AI provider contracts.
  - `config/product-configs.ts` — Data-driven configurations for Polo, T-shirt, Hoodie, Sweatshirt, Jacket, Women's Tops, Jeans & Trousers, Bags, and Accessories (components, fabrics, UV/print zones, GLB model paths).
  - `stores/` — Typed Zustand stores (`useStudioStore.ts`, `useHistoryStore.ts`, `useAIStore.ts`) with clean separation of session, product, components/materials, layers, 2D artwork, camera, and undo/redo history.
  - `services/ai/` — `AIProvider` interface, `ComfyUIProvider` contract (server-side proxy ready, no client secrets), `HostedInferenceProvider` contract, and `AIProviderRegistry` (never fakes successful generation when unconfigured).
  - `components/layout/` — `StudioShell.tsx`, `StudioHeader.tsx`, `LeftSidebar.tsx`, `RightSidebar.tsx`, `BottomToolbar.tsx`.
  - `components/viewport/` — `StudioViewport3D.tsx`, `SceneCanvas.tsx` (R3F + Three.js + Drei + procedural 3D garment stage + GLB loader boundary), `CameraControls.tsx`, `ViewPresets.tsx`, `ModelLoader.tsx`.
  - `components/product/` — `GarmentSelector.tsx`, `ProductSelector.tsx`, `ComponentSelector.tsx`.
  - `components/materials/` — `ColorEditor.tsx` (Presets, HEX, RGB sliders, recent colors), `FabricSelector.tsx`, `MaterialEditor.tsx`.
  - `components/layers/` — `LayerManager.tsx`, `LayerItem.tsx`.
  - `components/artwork/` — `ArtworkPanel.tsx`, `ArtworkUploader.tsx`, `TextEditor.tsx`, `UVPlacementPanel.tsx`, `PropertiesPanel.tsx`, and `Editor2DBoundary.tsx` (integrating the existing Fabric.js 2D engine).
  - `components/ai/` — `AIAssistant.tsx`, `AIPromptInput.tsx`, `AIResultGallery.tsx`.
- **Integration Points:**
  - `wearyourdesign/src/app/design-studio/page.tsx` — Mounts `StudioShell` (preserving `?product=` and `?designId=` query parameters, Auth.js session awareness, `SavedDesignsProvider`, and `CartProvider`).
  - No breaking changes to `schema.ts`, `auth.ts`, `middleware.ts`, `/cart`, `/checkout`, `/admin`, or `/employee`.
