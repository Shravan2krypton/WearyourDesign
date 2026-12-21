import { BrandStory } from "@/components/home/brand-story";
import { CollectionBanner } from "@/components/home/collection-banner";
import { CommunityShowcase } from "@/components/home/community-showcase";
import { FeaturedCategories } from "@/components/home/featured-categories";
import { FeaturedProducts } from "@/components/home/featured-products";
import { Hero } from "@/components/home/hero";
import { StudioCta } from "@/components/home/studio-cta";

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedCategories />
      <CollectionBanner />
      <FeaturedProducts />
      <StudioCta />
      <CommunityShowcase />
      <BrandStory />
      {/* Newsletter lives in the site footer (id="newsletter"). */}
    </>
  );
}
