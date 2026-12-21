# WearYourDesign — Known Issues & Limitations

## Functional gaps (not yet implemented)

- **Payments** — no gateway (Razorpay/etc.); orders are created with status `placed` and no payment verification. Do not take real money until PAY-* features land.
- **Cart** — localStorage only; no server cart, no guest→account merge on login, no coupons, no save-for-later.
- **Order lifecycle** — single `status` string; no status history table, transitions, cancellation, returns, refunds, tracking, invoices.
- **Admin product/order CRUD** — catalog and orders are read-only in admin UI (DB has the fields; UI doesn't edit them yet).
- **Design approval** — employee review queue is UI-only; decisions aren't persisted or tied to orders.
- **Notifications** — no email/SMS/push; invitation links must be shared manually by the admin.
- **Reviews/ratings, coupons, banners, wishlists (multi), recently-viewed, comparison, sort/filter/pagination on catalog** — absent.
- **Email/password auth, email verification, password reset** — Google OAuth only (by design).
- **Account deletion, data export** — absent.
- **Profile image upload** — URL field only; no object storage.
- **SEO** — no sitemap/robots/canonical/product structured data.

## Technical limitations

- **Rate limiting** is in-memory per instance — ineffective across multiple serverless instances; move to Upstash/Redis before scale.
- **Stock decrement** has no row-level lock; concurrent checkouts of the last unit could oversell by a small margin. Add `SELECT … FOR UPDATE` or an inventory ledger for hard guarantees.
- **Invitation email** — no SMTP; `inviteUrl` is returned to the admin UI once.
- **Static fallback catalog** (`src/data/products.ts`) duplicates DB content — regenerate via `scripts/generate-static-catalog.ts` after catalog changes; it only serves when DB is unreachable or during build.
- **Admin dashboard stats** still use sample data (`src/data/orders.ts`).
- **Session callback** performs one extra DB read per request (needed for fresh role/status).
- **Design assets** are stored inline in the `designs.payload` JSONB — fine at current sizes; move to object storage if payloads grow.
- **Audit logs** cover privileged actions only, not every employee/customer mutation.

## Operational notes

- Neon's free-tier compute can sleep; first query after idle may be slow (~500ms–1s). Catalog pages use 60s ISR to absorb this.
- `next build` never requires DB access (catalog uses static fallback at build time).
- Remote demo images point to `images.unsplash.com` — replace with licensed/generated photography before real launch (per sample-data README).
- `local_asset` sample images reference SVGs already present in `public/images/products/`; `placeholder` entries render branded tonal placeholders by design.
