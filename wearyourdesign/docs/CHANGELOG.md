# WearYourDesign — Changelog

## 2026-12-21 — Sample catalog import + User Management/RBAC (commits `1119caa`, `10513de`)

### Added
- 300-product official catalog (100 clothing / 100 accessories / 100 jewellery) seeded from `scripts/sample-data/*.json`; legacy 24 demo products removed.
- Product fields: `sku`, `stockQuantity`, `isActive`, `isFeatured` (+ indexes, migration `0002`).
- Static fallback catalog regenerated to match DB (`scripts/generate-static-catalog.ts`).
- Out-of-stock handling: PDP disables add-to-cart; order API rejects oversell and decrements stock transactionally.
- `next/image` remotePatterns for `images.unsplash.com`.
- RBAC schema (migration `0003`): `user_profiles`, `employee_profiles`, `invitations`, `audit_logs`, `user.status`.
- APIs: `/api/profile`, `/api/addresses` PATCH, `/api/admin/users`(+`[id]`), `/api/admin/invitations`(+`[id]`), `/api/invitations/accept`, `/api/employee/profile`, `/api/admin/audit-logs`.
- Pages/UI: `/admin/users` rebuild (search/filter/pagination/role+status/invite modal), `/admin/audit-logs`, `/invite/[token]`, `/access-denied`, profile page account form + address manager + employee card.
- `src/lib/rbac.ts`: zod schemas, SHA-256 invitation tokens, audit helper, rate limiter.
- Zod dependency added.

### Changed
- DB driver: `neon-http` → `Pool` (`neon-serverless`) for transaction support.
- Auth session callback reads role/status/phone from DB every request.
- Middleware redirects wrong-role → `/access-denied`, deactivated → `/access-denied?reason=deactivated`.
- `getApiUser` returns 403 for deactivated accounts.
- Catalog layer skips DB during production builds; static fallback on runtime errors.
- Homepage featured section uses `isFeatured` DB flag.

### Fixed
- Session role resolution (was always `customer`).
- Multi-write operations failing on neon-http (orders, profile, invitations).

## Earlier (commits up to `4c7733f`)

- Unified Next.js frontend; Expo app removed.
- Google OAuth via Auth.js v5 + Neon; database sessions; middleware route protection.
- Phase-2 commerce tables: products, orders, order_items, designs, addresses.
- API routes for products/orders/designs/addresses; contexts rewired to API.
- Checkout: async order placement, saved-address picker.
- Production deploy to Vercel (`wearyourdesign-seven.vercel.app`), admin role granted.
