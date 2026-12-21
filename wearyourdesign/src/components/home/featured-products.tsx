import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Reveal } from "@/components/shared/reveal";
import { ProductGrid } from "@/components/products/product-grid";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { getProducts } from "@/lib/catalog";

export const revalidate = 60;

export async function FeaturedProducts() {
  const products = await getProducts();
  const featured = products.slice(0, 8);

  return (
    <section aria-labelledby="featured-products-heading" className="border-y border-border bg-surface py-16 sm:py-24">
      <Container>
        <Reveal>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="The edit"
              title={
                <>
                  Featured <span className="italic text-sand">pieces</span>
                </>
              }
              description="A rotating selection from the WYD catalog — each piece photographed on the body, priced in INR."
            />
            <Button href="/clothing" variant="outline" size="sm" className="shrink-0">
              View all
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </Reveal>
        <div className="mt-12">
          <ProductGrid products={featured} />
        </div>
        <Reveal className="mt-12 text-center">
          <Link
            href="/search"
            className="text-sm font-medium text-warm-grey underline-offset-4 transition-colors hover:text-espresso hover:underline"
          >
            Or browse the full catalog in search →
          </Link>
        </Reveal>
      </Container>
    </section>
  );
}
