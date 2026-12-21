/**
 * Seeds the `products` table from scripts/sample-data/*.json — the official
 * WearYourDesign 300-product catalog (100 per category). Idempotent upsert
 * keyed on slug; removes the legacy demo products (p-*) that the sample
 * data replaces.
 *
 * Run: npx tsx scripts/seed-sample-data.ts
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { loadEnvFile } from "node:process";

try {
  loadEnvFile(".env.local");
} catch {
  /* env may already be present */
}

interface SampleImage {
  mode: "remote_demo" | "local_asset" | "placeholder";
  src?: string;
  label?: string;
  tone?: string;
}

interface SampleProduct {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  compareAtPrice: number;
  description: string;
  material: string;
  badge?: string;
  rating?: number;
  reviewCount?: number;
  customizable: boolean;
  colors: string[];
  sizes: string[];
  image: SampleImage;
  createdAt: string;
  sku: string;
  stockQuantity: number;
  isActive: boolean;
  isFeatured: boolean;
}

function loadSampleProducts(): SampleProduct[] {
  const dir = join(__dirname, "sample-data");
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .flatMap((f) => JSON.parse(readFileSync(join(dir, f), "utf8")) as SampleProduct[]);
}

async function main() {
  const { db } = await import("../src/lib/db");
  const { products } = await import("../src/lib/db/schema");
  const { like } = await import("drizzle-orm");

  const catalog = loadSampleProducts();

  const rows = catalog.map((p) => {
    const image = p.image ?? { mode: "placeholder" as const };
    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      category: p.category,
      price: Math.round(p.price),
      compareAtPrice: p.compareAtPrice != null ? Math.round(p.compareAtPrice) : null,
      description: p.description ?? "",
      material: p.material ?? "",
      badge: p.badge ?? null,
      rating: p.rating ?? null,
      reviewCount: p.reviewCount ?? null,
      customizable: p.customizable ?? false,
      colors: p.colors ?? [],
      sizes: p.sizes ?? [],
      imageSrc: image.mode === "placeholder" ? null : (image.src ?? null),
      imageLabel: image.label ?? null,
      imageTone: image.tone ?? null,
      sku: p.sku ?? null,
      stockQuantity: p.stockQuantity ?? null,
      isActive: p.isActive ?? true,
      isFeatured: p.isFeatured ?? false,
      createdAt: p.createdAt ?? null,
    };
  });

  // Replace-then-insert keeps the seed idempotent: drizzle's multi-row
  // onConflictDoUpdate cannot express per-row update values, and product
  // references elsewhere (order_items, designs) are plain text + snapshots,
  // so deleting catalog rows is safe.
  const { inArray } = await import("drizzle-orm");
  await db.delete(products).where(inArray(products.slug, rows.map((r) => r.slug)));

  const CHUNK = 50;
  for (let i = 0; i < rows.length; i += CHUNK) {
    const chunk = rows.slice(i, i + CHUNK);
    let attempt = 0;
    for (;;) {
      try {
        await db.insert(products).values(chunk);
        break;
      } catch (err) {
        attempt += 1;
        if (attempt >= 4) throw err;
        await new Promise((r) => setTimeout(r, 1500 * attempt));
      }
    }
    process.stdout.write(`\r  inserted ${Math.min(i + CHUNK, rows.length)}/${rows.length}`);
  }
  console.log();

  // Remove the original 24 demo products (ids like "p-overshirt") that the
  // sample catalog replaces. order_items reference productId as plain text
  // and keep their own snapshot, so historical orders are unaffected.
  const removed = await db
    .delete(products)
    .where(like(products.id, "p-%"))
    .returning({ id: products.id });

  console.log(`Seeded ${catalog.length} sample products; removed ${removed.length} legacy demo products.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
