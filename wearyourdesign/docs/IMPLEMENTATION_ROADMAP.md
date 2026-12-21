# WearYourDesign — Implementation Roadmap

Phases follow the audit's Part F ordering. ✅ = done & verified, 🔶 = partial, ⬜ = not started.

| Phase | Scope | Status |
|---|---|---|
| 0 | Repository inspection & audit | ✅ `docs/PROJECT_AUDIT.md` |
| 1 | Architecture consolidation & UI preservation | ✅ unified Next.js app |
| 2 | Neon DB + authentication | ✅ Auth.js + Google OAuth + DB sessions; **user management/RBAC ✅** (profiles, employee records, invitations, audit logs, admin console) |
| 3 | Products, categories, inventory | 🔶 300-product catalog + stock decrement live; variants-per-SKU, admin CRUD, low-stock alerts pending |
| 4 | Design Studio | 🔶 editor + DB persistence done; approval persistence, versioning, asset storage pending |
| 5 | Cart & wishlist | 🔶 cart functional (localStorage) + server-side totals at order; server cart, sync, coupons pending |
| 6 | Checkout & payments | 🔶 checkout + DB orders live; **payment gateway (Razorpay), webhooks, refunds — P0 next** |
| 7 | Orders & tracking | 🔶 order history/details live; status machine, tracking, returns, invoices pending |
| 8 | Admin dashboard | 🔶 user/staff management + audit log done; product/order CRUD, reports, banners pending |
| 9 | Employee dashboard | 🔶 profile + access control done; task assignment, persisted design decisions pending |
| 10 | Notifications & support | ⬜ no email/push infrastructure; support tickets, reviews pending |
| 11 | Security & performance | 🔶 RBAC, validation, audit, rate-limit (in-memory) done; edge hardening, monitoring pending |
| 12 | Advanced features | ⬜ P3 backlog |
| 13 | Production testing & deployment | 🔶 deployed on Vercel; full E2E + load testing pending |

## Recommended next sequence

1. **Payments** — Razorpay order creation → payment verification webhook → order status `payment_confirmed`; idempotency keys.
2. **Order state machine** — `order_status_history` table + admin/employee transition APIs + customer timeline UI.
3. **Persist design approvals** — link employee review decisions to orders/designs.
4. **Server cart + guest merge** — `carts`/`cart_items` tables keyed by session/user.
5. **Notifications** — Resend/SES for order + invitation emails; in-app notification center.
6. **Admin product CRUD** — create/edit products, stock, featured flags, categories.
7. **Catalog UX** — sort/filter/pagination, recently viewed, reviews.
8. **SEO** — sitemap.ts, robots.ts, product JSON-LD.
