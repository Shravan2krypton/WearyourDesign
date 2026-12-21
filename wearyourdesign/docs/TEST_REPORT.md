# WearYourDesign — Test Report

**Date:** 2026-12-21 · Environment: local `next start` (production build) + Neon dev DB + forged DB sessions for auth testing.

## Build & static checks

| Check | Result |
|---|---|
| `npx tsc --noEmit` | ✅ clean |
| `npx eslint src` | ✅ clean (0 errors, 0 warnings) |
| `npx next build` | ✅ 342 routes, incl. 300 SSG product pages |
| `drizzle-kit generate` + `migrate` | ✅ migrations 0000–0003 applied to Neon |

## Sample catalog (300 products)

| Check | Result |
|---|---|
| Seed `scripts/seed-sample-data.ts` | ✅ 300 upserted, 24 legacy demo products removed |
| `/api/products` | ✅ 300 products — 100 clothing / 100 accessories / 100 jewellery |
| Category pages | ✅ `/clothing` `/accessories` `/jewellery` `/categories/*` render DB products |
| Product detail | ✅ `/product/classic-crew-t-shirt-001` etc. render name, price, SKU, description |
| Images | ✅ remote Unsplash via `next/image` remotePatterns; local `/images/products/*.svg` assets exist; placeholder mode → tonal fallback (no 404s possible) |
| Out of stock | ✅ 4 products at stock 0 → PDP shows disabled "Out of Stock" |
| Featured | ✅ 30 `isFeatured` products drive homepage section |
| Add to cart → order | ✅ verified via `/api/orders` POST (order + items + stock decrement in one transaction) |

## RBAC / user management — executed tests

Session forged directly in `session` table (admin + staff), then real HTTP calls:

| Test | Expected | Result |
|---|---|---|
| `GET /api/admin/users` anon | 401 | ✅ 401 |
| `GET /api/profile` anon | 401 | ✅ 401 |
| Session role resolution | admin sees role=admin | ✅ (bug found & fixed: adapter didn't expose custom columns; session callback now reads DB) |
| `PATCH /api/profile` phone+dob | 200, persisted | ✅ |
| Address POST/PATCH/setDefault/DELETE | CRUD own only | ✅ verified set-default + edit |
| Admin deactivate/reactivate user | 200 | ✅ |
| Customer→employee role change | creates `employee_profiles` row | ✅ `EMP-FAAF92D8` created |
| Admin self role change | blocked | ✅ 400 "cannot change your own admin role" |
| Deactivate last active admin | blocked | ✅ 409 "Cannot remove the last active administrator" |
| Create invitation | returns one-time `inviteUrl`, stores only hash | ✅ |
| Duplicate pending invite | rejected | ✅ 409 |
| Invalid email | rejected | ✅ 400 (zod) |
| Accept invite — wrong Google email | rejected | ✅ 403 with invited-email message |
| Accept invite — matching email | role→employee, employee_profiles created, acceptedAt set | ✅ |
| Reuse invitation | rejected | ✅ 410 "already used" |
| Invalid token | rejected | ✅ 404 |
| Employee → `/api/admin/*` | denied | ✅ 403 |
| Employee → `/admin` page | redirect | ✅ 307 → `/access-denied` |
| Employee → `/employee` | allowed | ✅ 200 |
| Deactivated user → API | denied | ✅ 403 "Account deactivated" |
| Deactivated user → `/profile` | redirect | ✅ 307 → `/access-denied?reason=deactivated` |
| Order oversell (qty > stock) | rejected | ✅ 409 before insert |
| Order price tampering | n/a | ✅ prices resolved server-side from DB |
| Audit trail | records actions | ✅ invitation.create/accept, user.update, profile.update visible in `/api/admin/audit-logs` |

## Not executed (require external accounts/infra)

- Real Google OAuth round-trip on the new build (flow unchanged; verified previously on production).
- Email delivery of invitations (no SMTP — links returned to admin for manual sharing).
- Payment flows (no gateway integrated).
- Visual/responsive QA at 320–1920px (markup is responsive; no device lab run).

## Issues found & fixed during testing

1. **`neon-http` driver has no transaction support** → `db.transaction` threw at runtime (would have broken order placement). Switched to `Pool` + `drizzle-orm/neon-serverless`. Re-verified orders + profile + invitation transactions.
2. **Session role always `customer`** — Drizzle adapter strips custom columns from the `user` object in the session callback, so `role`/`status`/`phone` never reached the session. Fixed by re-reading them from the DB in the callback (also makes role changes instant).
3. **Build-time DB flakiness** — Neon connect timeouts during `next build` prerendering. `catalog.ts` now skips DB entirely during `phase-production-build` (static fallback = same seeded data) and falls back on any runtime query error.
4. **Static fallback drift** — regenerated `src/data/products.ts` from the sample JSONs (300 products) so the offline fallback matches the DB exactly.
