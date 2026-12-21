import type { Metadata } from "next";
import Link from "next/link";

import { ProductGrid } from "@/components/products/product-grid";
import { Reveal } from "@/components/shared/reveal";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { categories } from "@/data/products";
import { getProducts } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import type { ProductCategory } from "@/types";

export const metadata: Metadata = {
  title: "All Products",
  description:
    "The complete WearYourDesign catalog — clothing, accessories and jewellery, prices in INR.",
};

interface ProductsPageProps {
  searchParams: Promise<{ category?: string }>;
}

export const revalidate = 60;

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const { category } = await searchParams;
  const allProducts = await getProducts();
  const active = categories.some((c) => c.slug === category)
    ? (category as ProductCategory)
    : null;
  const items = active
    ? allProducts.filter((p) => p.category === active)
    : allProducts;

  return (
    <>
      <section className="border-b border-border bg-surface">
        <Container className="py-12 sm:py-16">
          <Reveal>
            <SectionHeading
              eyebrow="Full catalog"
              title={
                <>
                  All <span className="italic text-sand">pieces</span>
                </>
              }
              description={`${allProducts.length} products across clothing, accessories and jewellery.`}
            />
          </Reveal>

          {/* Category filter chips */}
          <nav aria-label="Filter by category" className="mt-8 flex flex-wrap gap-2">
            <Link
              href="/products"
              aria-current={!active ? "page" : undefined}
              className={cn(
                "rounded-pill border px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors",
                !active
                  ? "border-espresso bg-espresso text-ivory"
                  : "border-border bg-surface text-warm-grey hover:border-espresso/40 hover:text-espresso",
              )}
            >
              Everything
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/products?category=${cat.slug}`}
                aria-current={active === cat.slug ? "page" : undefined}
                className={cn(
                  "rounded-pill border px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors",
                  active === cat.slug
                    ? "border-espresso bg-espresso text-ivory"
                    : "border-border bg-surface text-warm-grey hover:border-espresso/40 hover:text-espresso",
                )}
              >
                {cat.name}
              </Link>
            ))}
          </nav>
        </Container>
      </section>

      <section className="py-12 sm:py-16" aria-live="polite">
        <Container>
          <ProductGrid products={items} />
        </Container>
      </section>
    </>
  );
}
