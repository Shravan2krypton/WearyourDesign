/**
 * Seeds the `products` table from src/data/products.ts (idempotent upsert).
 * Run: npx tsx scripts/seed-products.ts
 */
import { loadEnvFile } from "node:process";

try {
  loadEnvFile(".env.local");
} catch {
  /* env may already be present */
}

async function main() {
  const { db } = await import("../src/lib/db");
  const { products } = await import("../src/lib/db/schema");
  const { products: catalogProducts } = await import("../src/data/products");

  for (const p of catalogProducts) {
    await db
      .insert(products)
      .values({
        id: p.id,
        slug: p.slug,
        name: p.name,
        category: p.category,
        price: p.price,
        compareAtPrice: p.compareAtPrice ?? null,
        description: p.description,
        material: p.material,
        story: p.story ?? null,
        badge: p.badge ?? null,
        rating: p.rating ?? null,
        reviewCount: p.reviewCount ?? null,
        customizable: p.customizable ?? false,
        colors: p.colors ?? [],
        sizes: p.sizes ?? [],
        imageSrc: p.image?.src ?? null,
        imageLabel: p.image?.label ?? null,
        imageTone: p.image?.tone ?? null,
        createdAt: p.createdAt ?? null,
      })
      .onConflictDoUpdate({
        target: products.slug,
        set: {
          name: p.name,
          category: p.category,
          price: p.price,
          compareAtPrice: p.compareAtPrice ?? null,
          description: p.description,
          material: p.material,
          story: p.story ?? null,
          badge: p.badge ?? null,
          rating: p.rating ?? null,
          reviewCount: p.reviewCount ?? null,
          customizable: p.customizable ?? false,
          colors: p.colors ?? [],
          sizes: p.sizes ?? [],
          imageSrc: p.image?.src ?? null,
          imageLabel: p.image?.label ?? null,
          imageTone: p.image?.tone ?? null,
        },
      });
  }
  console.log(`Seeded ${catalogProducts.length} products.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
