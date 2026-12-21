import { Reveal } from "@/components/shared/reveal";
import { CategoryCard } from "@/components/products/category-card";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { categories, productsByCategory } from "@/data/products";

export function FeaturedCategories() {
  return (
    <section id="categories" aria-labelledby="categories-heading" className="py-16 sm:py-24">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Curated for you"
            title={
              <>
                Shop by <span className="italic text-sand">category</span>
              </>
            }
            description="Three worlds of WYD — ready-to-wear silhouettes, finishing accessories, and jewellery designed to be layered into your story."
          />
        </Reveal>
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <CategoryCard
              key={category.slug}
              category={category}
              productCount={productsByCategory(category.slug).length}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
