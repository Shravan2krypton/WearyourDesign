import { and, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { products, type ProductRow } from "@/lib/db/schema";
import {
  products as staticProducts,
  getProductById as staticGetById,
  getProductBySlug as staticGetBySlug,
  productsByCategory as staticByCategory,
} from "@/data/products";
import type { Product, ProductCategory } from "@/types";

/** Maps a products table row back to the shared Product type. */
export function rowToProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category as Product["category"],
    price: row.price,
    compareAtPrice:
      row.compareAtPrice != null && row.compareAtPrice > row.price
        ? row.compareAtPrice
        : undefined,
    description: row.description,
    material: row.material,
    story: row.story ?? undefined,
    badge: (row.badge as Product["badge"]) ?? undefined,
    rating: row.rating ?? undefined,
    reviewCount: row.reviewCount ?? undefined,
    customizable: row.customizable,
    colors: row.colors ?? [],
    sizes: row.sizes ?? [],
    image: {
      src: row.imageSrc ?? undefined,
      label: row.imageLabel ?? "",
      tone: row.imageTone ?? "from-[#e9dfd0] to-[#b58b62]",
    },
    createdAt: row.createdAt ?? "",
    sku: row.sku ?? undefined,
    stockQuantity: row.stockQuantity ?? undefined,
    isFeatured: row.isFeatured,
  };
}

async function withFallback<T>(query: () => Promise<T>, fallback: () => T): Promise<T> {
  // Never touch the database while prerendering at build time — catalog
  // pages must build even when the DB is unreachable, and ISR revalidate
  // refreshes them with live data shortly after deploy.
  if (process.env.NEXT_PHASE === "phase-production-build") {
    return fallback();
  }
  try {
    return await query();
  } catch (err) {
    console.error("[catalog] database query failed, using static fallback:", err);
    return fallback();
  }
}

export async function getProducts(category?: ProductCategory | string): Promise<Product[]> {
  return withFallback(
    async () => {
      const active = eq(products.isActive, true);
      const rows = category
        ? await db.select().from(products).where(and(active, eq(products.category, category)))
        : await db.select().from(products).where(active);
      return rows.map(rowToProduct);
    },
    () => (category ? staticByCategory(category as ProductCategory) : staticProducts),
  );
}

export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  return withFallback(
    async () => {
      const rows = await db
        .select()
        .from(products)
        .where(and(eq(products.isActive, true), eq(products.isFeatured, true)))
        .limit(limit);
      return rows.length > 0 ? rows.map(rowToProduct) : (await getProducts()).slice(0, limit);
    },
    () => staticProducts.slice(0, limit),
  );
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return withFallback(
    async () => {
      const rows = await db
        .select()
        .from(products)
        .where(eq(products.slug, slug))
        .limit(1);
      return rows[0] ? rowToProduct(rows[0]) : null;
    },
    () => staticGetBySlug(slug) ?? null,
  );
}

export async function getProductSlugs(): Promise<string[]> {
  return withFallback(
    async () => {
      const rows = await db.select({ slug: products.slug }).from(products);
      return rows.map((r) => r.slug);
    },
    () => staticProducts.map((p) => p.slug),
  );
}

export async function getProductById(id: string): Promise<Product | null> {
  return withFallback(
    async () => {
      const rows = await db.select().from(products).where(eq(products.id, id)).limit(1);
      return rows[0] ? rowToProduct(rows[0]) : null;
    },
    () => staticGetById(id) ?? null,
  );
}
