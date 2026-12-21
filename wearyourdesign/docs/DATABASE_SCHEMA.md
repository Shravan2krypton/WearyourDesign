# WearYourDesign — Database Schema

Neon PostgreSQL · Drizzle ORM · migrations in `wearyourdesign/drizzle/` (0000–0003 applied).

## Entity map

```
user ─┬─ account / session / verificationToken   (Auth.js adapter)
      ├─< user_profiles        (1:1, phone/dob/profileImage)
      ├─< employee_profiles    (1:1, staff record)
      ├─< addresses            (1:N, isDefault flag)
      ├─< designs              (1:N, Fabric JSON payload)
      ├─< orders ─< order_items (1:N, snapshot jsonb)
      ├─< invitations.invitedBy (staff invites; token stored as SHA-256 hash)
      └─< audit_logs           (actorUserId; targetUserId nullable)
products  (catalog; sku/stockQuantity/isActive/isFeatured)
```

## Tables

### Auth (Auth.js adapter — do not rename columns)

| Table | Key columns |
|---|---|
| `user` | id, name, email (unique), emailVerified, image, **role** (`customer`/`employee`/`admin`, default `customer`), **status** (`active`/`deactivated`), phone, createdAt, updatedAt |
| `account` | userId FK cascade, type, provider, providerAccountId, tokens… PK(provider, providerAccountId) |
| `session` | sessionToken PK, userId FK cascade, expires |
| `verificationToken` | identifier+token PK, expires |

### Commerce

**products** — id PK, slug unique, name, category, price, compareAtPrice, description, material, story, badge, rating, reviewCount, customizable, colors jsonb, sizes jsonb, imageSrc/imageLabel/imageTone, **sku**, **stockQuantity**, **isActive**, **isFeatured**, createdAt. Indexes: category, sku, isActive.

**addresses** — id, userId FK cascade, label, line1, line2, city, state, pincode, isDefault, createdAt. Index: userId.

**designs** — id, userId FK cascade, title, productId, productName, totalPrice, payload jsonb (full `SavedCustomDesign`: Fabric views, previews, elements), createdAt, updatedAt. Index: userId.

**orders** — id, number unique (`WYD-…`), userId FK cascade, status (default `placed`), total, address jsonb, createdAt. Index: userId.

**order_items** — id, orderId FK cascade, productId (plain text, no FK — preserves history), name, unitPrice, qty, designId, designTitle, snapshot jsonb. Index: orderId.

### User management / RBAC

**user_profiles** — id, userId unique FK cascade, phone, dateOfBirth, profileImage, createdAt, updatedAt.

**employee_profiles** — id, userId unique FK cascade, employeeCode, department, designation, joiningDate, employmentStatus (`active`/`inactive`), createdAt, updatedAt. Indexes: userId, employeeCode.

**invitations** — id, email, role (`employee`/`admin`), tokenHash unique (SHA-256 of 32-byte token; plaintext never stored), department, designation, expiresAt, acceptedAt (null = pending), invitedBy FK cascade, createdAt. Indexes: email, tokenHash.

**audit_logs** — id, actorUserId FK cascade, action, targetUserId, metadata jsonb, createdAt. Indexes: actor, target, createdAt.

## Integrity notes

- Roles/status are **never** client-writable: set only via invitation acceptance or admin API; `createUser` event forces `role='customer'`.
- Order items store a full snapshot — catalog edits/deletes cannot rewrite history.
- Stock is decremented inside the order transaction; oversell is rejected with 409 before insert.
- Deleting a user cascades sessions, profiles, addresses, designs, orders(+items) and their audit rows where they are the actor.
