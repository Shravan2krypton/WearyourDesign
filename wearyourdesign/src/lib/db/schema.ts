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

export type ProductRow = typeof products.$inferSelect;
export type OrderRow = typeof orders.$inferSelect;
export type OrderItemRow = typeof orderItems.$inferSelect;
export type DesignRow = typeof designs.$inferSelect;
export type AddressRow = typeof addresses.$inferSelect;
