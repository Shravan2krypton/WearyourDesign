"use client";

import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";

import { ASSETS } from "@/config/assets";
import { ProductGrid } from "@/components/products/product-grid";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { useWishlist } from "@/features/wishlist/wishlist-context";

export default function WishlistPage() {
  const { items, count } = useWishlist();

  return (
    <>
      <section className="border-b border-border bg-surface">
        <Container className="py-12 sm:py-16">
          <p className="wyd-eyebrow">Saved pieces</p>
          <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-espresso sm:text-5xl">
            Your <span className="italic text-sand">wishlist</span>
          </h1>
          <p className="mt-4 max-w-xl text-base text-warm-grey">
            {count === 0
              ? "Nothing saved yet — tap the heart on any piece to keep it here."
              : `${count} piece${count === 1 ? "" : "s"} saved for later.`}
          </p>
        </Container>
      </section>
      <section className="py-12 sm:py-16">
        <Container>
          {items.length === 0 ? (
            <EmptyState
              icon={Heart}
              illustrationSrc={ASSETS.illustrations.emptyWishlist}
              illustrationAlt="Minimal line illustration of an empty WearYourDesign wishlist"
              title="Your wishlist is empty"
              description="Save pieces you love and we'll keep them here — synced on this device for now."
              action={<Button href="/clothing">Explore clothing</Button>}
            />
          ) : (
            <ProductGrid products={items} />
          )}
          {items.length > 0 ? (
            <p className="mt-10 text-center">
              <Link
                href="/cart"
                className="inline-flex items-center gap-2 text-sm font-medium text-espresso underline-offset-4 hover:text-sand hover:underline"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                Move on to your bag
              </Link>
            </p>
          ) : null}
        </Container>
      </section>
    </>
  );
}
