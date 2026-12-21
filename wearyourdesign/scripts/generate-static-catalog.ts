/**
 * Regenerates the `products` array inside src/data/products.ts from
 * scripts/sample-data/*.json so the offline/static fallback catalog always
 * matches the seeded database content.
 *
 * Run: npx tsx scripts/generate-static-catalog.ts
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface SampleImage {
  mode: string;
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
  compareAtPrice?: number;
  description: string;
  material: string;
  badge?: string;
  rating?: number;
  reviewCount?: number;
  customizable?: boolean;
  colors?: string[];
  sizes?: string[];
  image: SampleImage;
  createdAt: string;
  sku?: string;
  stockQuantity?: number;
  isFeatured?: boolean;
}

const dir = join(__dirname, "sample-data");
const products: SampleProduct[] = readdirSync(dir)
  .filter((f) => f.endsWith(".json"))
  .flatMap((f) => JSON.parse(readFileSync(join(dir, f), "utf8")) as SampleProduct[]);

const q = JSON.stringify;

function entry(p: SampleProduct): string {
  const img = p.image ?? { mode: "placeholder" };
  const imageSrc = img.mode === "placeholder" ? undefined : img.src;
  const lines = [
    `    id: ${q(p.id)},`,
    `    slug: ${q(p.slug)},`,
    `    name: ${q(p.name)},`,
    `    category: ${q(p.category)} as const,`,
    `    price: ${Math.round(p.price)},`,
  ];
  if (p.compareAtPrice != null && p.compareAtPrice > p.price) {
    lines.push(`    compareAtPrice: ${Math.round(p.compareAtPrice)},`);
  }
  lines.push(
    `    description: ${q(p.description ?? "")},`,
    `    material: ${q(p.material ?? "")},`,
  );
  if (p.badge) lines.push(`    badge: ${q(p.badge)} as const,`);
  if (p.rating != null) lines.push(`    rating: ${p.rating},`);
  if (p.reviewCount != null) lines.push(`    reviewCount: ${p.reviewCount},`);
  if (p.customizable) lines.push(`    customizable: true,`);
  if (p.colors?.length) lines.push(`    colors: ${q(p.colors)},`);
  if (p.sizes?.length) lines.push(`    sizes: ${q(p.sizes)},`);
  const imgFields = [
    imageSrc ? `src: ${q(imageSrc)}` : null,
    `label: ${q(img.label ?? p.name)}`,
    `tone: ${q(img.tone ?? "from-[#e9dfd0] to-[#b58b62]")}`,
  ]
    .filter(Boolean)
    .join(", ");
  lines.push(`    image: { ${imgFields} },`);
  lines.push(`    createdAt: ${q(p.createdAt ?? "")},`);
  if (p.sku) lines.push(`    sku: ${q(p.sku)},`);
  if (p.stockQuantity != null) lines.push(`    stockQuantity: ${p.stockQuantity},`);
  if (p.isFeatured) lines.push(`    isFeatured: true,`);
  return `  {\n${lines.join("\n")}\n  }`;
}

const byCategory = new Map<string, SampleProduct[]>();
for (const p of products) {
  const list = byCategory.get(p.category) ?? [];
  list.push(p);
  byCategory.set(p.category, list);
}

const body = [...byCategory.entries()]
  .map(
    ([cat, list]) =>
      `  /* ------------------------------ ${cat[0].toUpperCase() + cat.slice(1)} ------------------------------ */\n${list.map(entry).join(",\n")}`,
  )
  .join(",\n");

const file = join(__dirname, "..", "src", "data", "products.ts");
const src = readFileSync(file, "utf8");
const startMarker = "export const products: Product[] = [";
const endMarker = "];\n\nexport function productsByCategory";
const start = src.indexOf(startMarker);
const end = src.indexOf(endMarker);
if (start === -1 || end === -1) throw new Error("markers not found in products.ts");
const next = `${src.slice(0, start + startMarker.length)}\n${body}\n${src.slice(end)}`;
writeFileSync(file, next);
console.log(`Wrote ${products.length} products to src/data/products.ts`);
