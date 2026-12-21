import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

/**
 * Auth.js Drizzle adapter schema — table/column names follow the
 * @auth/drizzle-adapter conventions exactly. `role`, `phone`, and the
 * timestamp columns are WYD extensions; the adapter ignores unknown
 * columns on write and `role` defaults to "customer".
 */
export const users = pgTable("user", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: timestamp("emailVerified", { mode: "date" }),
  image: text("image"),
  // WYD extension — never settable via public registration/OAuth profile.
  role: text("role").notNull().default("customer"),
  // Account lifecycle: "active" | "deactivated". Checked on every API call.
  status: text("status").notNull().default("active"),
  phone: text("phone"),
  createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updatedAt", { mode: "date" })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const accounts = pgTable(
  "account",
  {
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (table) => [primaryKey({ columns: [table.provider, table.providerAccountId] })],
);

export const sessions = pgTable("session", {
  sessionToken: text("sessionToken").primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verificationToken",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.identifier, table.token] })],
);

/* ------------------------------------------------------------------ */
/* Commerce tables (Phase 2)                                           */
/* ------------------------------------------------------------------ */

/** Product catalog — mirrors the Product type; image fields flattened for queries. */
export const products = pgTable(
  "products",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    category: text("category").notNull(),
    price: integer("price").notNull(),
    compareAtPrice: integer("compareAtPrice"),
    description: text("description").notNull().default(""),
    material: text("material").notNull().default(""),
    story: text("story"),
    badge: text("badge"),
    rating: doublePrecision("rating"),
    reviewCount: integer("reviewCount"),
    customizable: boolean("customizable").notNull().default(false),
    colors: jsonb("colors")
      .$type<string[]>()
      .notNull()
      .$defaultFn(() => []),
    sizes: jsonb("sizes")
      .$type<string[]>()
      .notNull()
      .$defaultFn(() => []),
    imageSrc: text("imageSrc"),
    imageLabel: text("imageLabel"),
    imageTone: text("imageTone"),
    sku: text("sku"),
    stockQuantity: integer("stockQuantity"),
    isActive: boolean("isActive").notNull().default(true),
    isFeatured: boolean("isFeatured").notNull().default(false),
    createdAt: text("createdAt"),
  },
  (table) => [
    index("products_category_idx").on(table.category),
    index("products_sku_idx").on(table.sku),
    index("products_active_idx").on(table.isActive),
  ],
);

export const addresses = pgTable(
  "addresses",
  {
    id: text("id").primaryKey(),
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    label: text("label").notNull().default("Home"),
    line1: text("line1").notNull(),
    line2: text("line2"),
    city: text("city").notNull(),
    state: text("state").notNull(),
    pincode: text("pincode").notNull(),
    isDefault: boolean("isDefault").notNull().default(false),
    createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow(),
  },
  (table) => [index("addresses_user_idx").on(table.userId)],
);

/** Saved Design Studio creations. `payload` holds the full SavedCustomDesign JSON. */
export const designs = pgTable(
  "designs",
  {
    id: text("id").primaryKey(),
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    productId: text("productId"),
    productName: text("productName"),
    totalPrice: integer("totalPrice"),
    payload: jsonb("payload").notNull(),
    createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updatedAt", { mode: "date" }).notNull().defaultNow(),
  },
  (table) => [index("designs_user_idx").on(table.userId)],
);

export const orders = pgTable(
  "orders",
  {
    id: text("id").primaryKey(),
    number: text("number").notNull().unique(),
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("placed"),
    total: integer("total").notNull(),
    address: jsonb("address").notNull(),
    createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow(),
  },
  (table) => [index("orders_user_idx").on(table.userId)],
);

export const orderItems = pgTable(
  "order_items",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    orderId: text("orderId")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: text("productId").notNull(),
    name: text("name").notNull(),
    unitPrice: integer("unitPrice").notNull(),
    qty: integer("qty").notNull(),
    designId: text("designId"),
    designTitle: text("designTitle"),
    // Snapshot of variant/design details so historical orders never change
    // when the catalog or design is edited later.
    snapshot: jsonb("snapshot"),
  },
  (table) => [index("order_items_order_idx").on(table.orderId)],
);

/* ------------------------------------------------------------------ */
/* User management + RBAC (Phase 3)                                    */
/* ------------------------------------------------------------------ */

/** Extended customer/employee profile details, 1:1 with `user`. */
export const userProfiles = pgTable(
  "user_profiles",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("userId")
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: "cascade" }),
    phone: text("phone"),
    dateOfBirth: text("dateOfBirth"),
    profileImage: text("profileImage"),
    createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updatedAt", { mode: "date" })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index("user_profiles_user_idx").on(table.userId)],
);

/** Staff record for employee accounts, 1:1 with `user`. */
export const employeeProfiles = pgTable(
  "employee_profiles",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("userId")
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: "cascade" }),
    employeeCode: text("employeeCode").notNull(),
    department: text("department").notNull().default("Operations"),
    designation: text("designation"),
    joiningDate: text("joiningDate"),
    employmentStatus: text("employmentStatus").notNull().default("active"),
    createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updatedAt", { mode: "date" })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("employee_profiles_user_idx").on(table.userId),
    index("employee_profiles_code_idx").on(table.employeeCode),
  ],
);

/**
 * Single-use staff invitations. Only the SHA-256 hash of the token is stored;
 * the plaintext token travels only inside the invite link.
 */
export const invitations = pgTable(
  "invitations",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    email: text("email").notNull(),
    role: text("role").notNull().default("employee"),
    tokenHash: text("tokenHash").notNull().unique(),
    department: text("department"),
    designation: text("designation"),
    expiresAt: timestamp("expiresAt", { mode: "date" }).notNull(),
    acceptedAt: timestamp("acceptedAt", { mode: "date" }),
    invitedBy: text("invitedBy")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow(),
  },
  (table) => [
    index("invitations_email_idx").on(table.email),
    index("invitations_token_idx").on(table.tokenHash),
  ],
);

/**
 * Legal consent records — one row per user per accepted document version.
 * Written only by POST /api/consent after an authenticated session exists;
 * login alone never implies consent.
 */
export const userConsents = pgTable(
  "user_consents",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    termsAccepted: boolean("termsAccepted").notNull().default(false),
    privacyAccepted: boolean("privacyAccepted").notNull().default(false),
    termsVersion: text("termsVersion").notNull(),
    privacyVersion: text("privacyVersion").notNull(),
    acceptedAt: timestamp("acceptedAt", { mode: "date" }).notNull().defaultNow(),
    consentMethod: text("consentMethod").notNull().default("google"),
  },
  (table) => [
    index("user_consents_user_idx").on(table.userId),
    index("user_consents_versions_idx").on(table.termsVersion, table.privacyVersion),
  ],
);

/** Append-only audit trail for privileged actions. */
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    actorUserId: text("actorUserId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    action: text("action").notNull(),
    targetUserId: text("targetUserId"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow(),
  },
  (table) => [
    index("audit_logs_actor_idx").on(table.actorUserId),
    index("audit_logs_target_idx").on(table.targetUserId),
    index("audit_logs_created_idx").on(table.createdAt),
  ],
);

export type ProductRow = typeof products.$inferSelect;
export type OrderRow = typeof orders.$inferSelect;
export type OrderItemRow = typeof orderItems.$inferSelect;
export type DesignRow = typeof designs.$inferSelect;
export type AddressRow = typeof addresses.$inferSelect;
export type UserProfileRow = typeof userProfiles.$inferSelect;
export type EmployeeProfileRow = typeof employeeProfiles.$inferSelect;
export type InvitationRow = typeof invitations.$inferSelect;
export type UserConsentRow = typeof userConsents.$inferSelect;
export type AuditLogRow = typeof auditLogs.$inferSelect;
