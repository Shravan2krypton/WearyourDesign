import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Star } from "lucide-react";

import { ProductGrid } from "@/components/products/product-grid";
import { ProductPurchasePanel } from "@/components/products/product-purchase-panel";
import { Reveal } from "@/components/shared/reveal";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { categoryBySlug } from "@/data/products";
import { getProductBySlug, getProductSlugs, getProducts } from "@/lib/catalog";
import { formatPriceINR } from "@/lib/utils";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const slugs = await getProductSlugs();
    return slugs.map((slug) => ({ slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.description,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const category = categoryBySlug.get(product.category);
  const related = (await getProducts(product.category))
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  return (
    <>
      {/* Breadcrumb */}
      <Container className="pt-8">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-warm-grey">
            <li>
              <Link href="/" className="hover:text-espresso hover:underline">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3 w-3" />
            </li>
            <li>
              <Link href={`/${product.category}`} className="hover:text-espresso hover:underline">
                {category?.name}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3 w-3" />
            </li>
            <li className="text-espresso" aria-current="page">
              {product.name}
            </li>
          </ol>
        </nav>
      </Container>

      {/* Main */}
      <Container className="grid grid-cols-1 gap-10 py-10 lg:grid-cols-2 lg:gap-16 lg:py-14">
        <Reveal>
          <div className="relative overflow-hidden rounded-md border border-border">
            <ImagePlaceholder
              {...product.image}
              aspect="aspect-[4/5]"
              caption={category?.name}
            />
            {product.badge ? (
              <div className="absolute left-4 top-4">
                <Badge variant={product.badge} />
              </div>
            ) : null}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <p className="wyd-eyebrow">{category?.name}</p>
          <h1 className="mt-3 font-serif text-4xl font-medium leading-[1.05] tracking-tight text-espresso sm:text-5xl">
            {product.name}
          </h1>
          {product.rating ? (
            <p className="mt-3 flex items-center gap-1.5 text-sm text-warm-grey">
              <Star className="h-4 w-4 fill-sand text-sand" aria-hidden="true" />
              {product.rating.toFixed(1)}
              <span className="text-warm-grey/60">
                · {product.reviewCount} reviews
              </span>
            </p>
          ) : null}

          <div className="mt-5 flex items-baseline gap-3">
            <span className="font-serif text-3xl font-medium text-espresso">
              {formatPriceINR(product.price)}
            </span>
            {product.compareAtPrice ? (
              <>
                <span className="text-base text-warm-grey line-through">
                  {formatPriceINR(product.compareAtPrice)}
                </span>
                <Badge variant="limited">
                  {Math.round((1 - product.price / product.compareAtPrice) * 100)}% off
                </Badge>
              </>
            ) : null}
          </div>

          <p className="mt-6 text-base leading-relaxed text-warm-grey">
            {product.description}
          </p>
          <p className="mt-2 text-sm text-warm-grey">
            <span className="font-medium text-espresso">Material:</span> {product.material}
          </p>
          {product.story ? (
            <p className="mt-4 border-l-2 border-sand/50 pl-4 font-serif text-lg italic leading-relaxed text-espresso/80">
              {product.story}
            </p>
          ) : null}

          <div className="mt-8">
            <ProductPurchasePanel product={product} />
          </div>

          <dl className="mt-10 grid grid-cols-2 gap-4 border-t border-border pt-6 text-sm sm:grid-cols-4">
            {[
              ["Ships in", "3–5 days"],
              ["Made to order", product.customizable ? "Yes" : "Ready stock"],
              ["Returns", "14 days"],
              ["Care", "Cold wash"],
            ].map(([term, value]) => (
              <div key={term}>
                <dt className="text-xs uppercase tracking-[0.12em] text-warm-grey">{term}</dt>
                <dd className="mt-1 font-medium text-espresso">{value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </Container>

      {/* Related */}
      {related.length > 0 ? (
        <section className="border-t border-border bg-surface py-16" aria-label="You may also like">
          <Container>
            <h2 className="font-serif text-3xl font-medium text-espresso">
              You may also <span className="italic text-sand">like</span>
            </h2>
            <div className="mt-10">
              <ProductGrid products={related} />
            </div>
          </Container>
        </section>
      ) : null}
    </>
  );
}
