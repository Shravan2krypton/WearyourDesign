# WearYourDesign — API Documentation

Base: `/api` · All endpoints return JSON `{ ok: true, … }` or `{ ok: false, error }`.
Auth: `authjs.session-token` cookie (Auth.js database session). Guards via `requireUser()` / `requireRole()` in `src/lib/api.ts`.

## Public

### GET /api/products
Query: `?category=clothing|accessories|jewellery`
→ `{ ok, products: Product[] }` — active products only, DB-backed with static fallback.

## Session-required (any active user)

### GET /api/profile → own profile (role, status, createdAt, phone, dob)
### PATCH /api/profile — zod-validated `{ name?, phone?, dateOfBirth? (YYYY-MM-DD), profileImage? (url) }`
### GET /api/addresses → saved addresses (default first)
### POST /api/addresses — `{ label?, line1, line2?, city, state, pincode(6-digit) }`; first address auto-default; max 10
### PATCH /api/addresses — edit fields `{ id, …fields }` or `{ id, setDefault: true }`
### DELETE /api/addresses?id=<id> — own addresses only (IDOR-safe)
### GET /api/orders → own orders; `?scope=all` for staff (admin/employee)
### POST /api/orders — `{ items: [{ productId, qty, size?, colorLabel?, customizationFee?, designId?, designTitle?, designPreview? }], address }`
  - Server resolves prices from DB; validates stock (`stockQuantity`), `isActive`, qty ≤ 20/line, ≤ 50 lines.
  - Transaction: insert order + items + decrement stock. Shipping ₹150 free ≥ ₹2,499 subtotal.
  - → 201 `{ order }` with `number`, `status:"placed"`, snapshot items.
### GET/POST/DELETE /api/designs — saved Studio designs (Fabric JSON payload ≤ 2 MB)
### POST /api/invitations/accept — `{ token }`; requires session; email must match invitation; single-use; 7-day expiry → `{ role }`

## Employee (`employee` or `admin`)

### GET /api/employee/profile → own `employee_profiles` row (code, department, designation, status)

## Admin only (`admin`)

### GET /api/admin/users?q=&role=&status=&page=
→ `{ users[20], page, pageSize, total, pendingInvitations[] }` — joins employee profile fields.

### PATCH /api/admin/users/[id] — `{ role?: customer|employee|admin, status?: active|deactivated }`
- Blocks self role change; blocks removing last active admin (409); syncs `employee_profiles`; writes audit log.

### GET /api/admin/invitations → all invitations (never returns token/hash)
### POST /api/admin/invitations — `{ email, role: employee|admin, department?, designation? }`
  - Rejects existing accounts (409), duplicate pending invites (409); rate-limited 10/min.
  - → 201 `{ invitation, inviteUrl }` — **token returned once in the URL; only SHA-256 hash stored.** No SMTP — share link manually.
### DELETE /api/admin/invitations/[id] — revoke pending invite

### GET /api/admin/audit-logs?page= → `{ logs[25], total }` — actor name/email joined.

## Role & permission matrix

| Area | customer | employee | admin |
|---|---|---|---|
| Store, cart, checkout, orders, designs, addresses, profile | ✅ own data | ✅ own data | ✅ own data |
| `/employee/*`, `/api/employee/*` | ❌ | ✅ | ✅ |
| `/admin/*`, `/api/admin/*` | ❌ | ❌ | ✅ |
| Role/status changes, invitations | ❌ | ❌ | ✅ (audited) |
| Own role change | ❌ | ❌ | ❌ (self-block + last-admin guard) |

## Error codes

`400` validation · `401` unauthenticated · `403` forbidden/deactivated · `404` not found · `409` conflict (stock, dup invite, last admin) · `410` invitation used/expired · `413` payload too large · `429` rate limited.
