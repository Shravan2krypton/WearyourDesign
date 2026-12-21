import type { ProductCategory } from "@/types";

import { Reveal } from "@/components/shared/reveal";
import { ProductGrid } from "@/components/products/product-grid";
import { Container } from "@/components/ui/container";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { categoryBySlug, productsByCategory } from "@/data/products";
import { notFound } from "next/navigation";

interface CategoryPageProps {
  category: ProductCategory;
}

export function CategoryPage({ category }: CategoryPageProps) {
  const meta = categoryBySlug.get(category);
  if (!meta) notFound();

  const items = productsByCategory(category);

  return (
    <>
      {/* Editorial header */}
      <section className="border-b border-border bg-surface">
        <Container className="grid grid-cols-1 items-center gap-8 py-12 sm:py-16 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <p className="wyd-eyebrow">{meta.name}</p>
            <h1 className="mt-3 font-serif text-4xl font-medium leading-[1.05] tracking-tight text-espresso sm:text-5xl lg:text-6xl">
              {meta.tagline}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-warm-grey sm:text-lg">
              {meta.description}
            </p>
            <p className="mt-6 text-xs font-medium uppercase tracking-[0.16em] text-warm-grey">
              {items.length} pieces · Prices in INR
            </p>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-5">
            <ImagePlaceholder
              {...meta.image}
              aspect="aspect-[16/10]"
              className="rounded-md"
            />
          </Reveal>
        </Container>
      </section>

      {/* Grid */}
      <section className="py-12 sm:py-16" aria-label={`${meta.name} products`}>
        <Container>
          <ProductGrid products={items} />
        </Container>
      </section>
    </>
  );
}
