"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { motion } from "motion/react";

import { Badge } from "@/components/ui/badge";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { useToast } from "@/components/ui/toast";
import { useWishlist } from "@/features/wishlist/wishlist-context";
import { categoryBySlug } from "@/data/products";
import { cn, formatPriceINR } from "@/lib/utils";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export function ProductCard({ product }: ProductCardProps) {
  const { isSaved, toggle } = useWishlist();
  const { showToast } = useToast();
  const saved = isSaved(product.id);
  const category = categoryBySlug.get(product.category);

  const onToggleWishlist = () => {
    toggle(product.id);
    showToast(saved ? "Removed from wishlist" : "Saved to wishlist", "info");
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col"
    >
      <Link
        href={`/product/${product.slug}`}
        className="relative block overflow-hidden rounded-md border border-border bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand"
        aria-label={`View ${product.name}`}
      >
        <ImagePlaceholder
          {...product.image}
          aspect="aspect-[3/4]"
          caption={category?.name}
          className="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        {product.badge ? (
          <div className="absolute left-3 top-3">
            <Badge variant={product.badge} />
          </div>
        ) : null}
      </Link>

      {/* Wishlist */}
      <button
        type="button"
        onClick={onToggleWishlist}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        className={cn(
          "absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition-all duration-200",
          saved
            ? "border-sand bg-sand text-espresso"
            : "border-border bg-surface/85 text-espresso hover:border-sand hover:text-sand",
        )}
      >
        <Heart className={cn("h-4 w-4", saved && "fill-current")} aria-hidden="true" />
      </button>

      {/* Meta */}
      <div className="flex flex-1 flex-col px-1 pt-4">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-warm-grey">
          {category?.name}
        </p>
        <Link
          href={`/product/${product.slug}`}
          className="mt-1 font-serif text-lg font-medium leading-snug text-espresso transition-colors hover:text-sand"
        >
          {product.name}
        </Link>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="text-sm font-semibold text-espresso">
            {formatPriceINR(product.price)}
          </span>
          {product.compareAtPrice ? (
            <span className="text-xs text-warm-grey line-through">
              {formatPriceINR(product.compareAtPrice)}
            </span>
          ) : null}
        </div>
        {product.rating ? (
          <p className="mt-1 text-xs text-warm-grey">
            ★ {product.rating.toFixed(1)}
            <span className="text-warm-grey/60"> ({product.reviewCount})</span>
          </p>
        ) : null}
      </div>
    </motion.article>
  );
}
