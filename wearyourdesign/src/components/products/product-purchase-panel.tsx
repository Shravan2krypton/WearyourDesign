"use client";

import Link from "next/link";
import { Heart, Minus, PenTool, Plus, ShoppingBag } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useCart } from "@/features/cart/cart-context";
import { useWishlist } from "@/features/wishlist/wishlist-context";
import { cn, formatPriceINR } from "@/lib/utils";
import type { Product } from "@/types";

export function ProductPurchasePanel({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { isSaved, toggle } = useWishlist();
  const { showToast } = useToast();
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState<string | undefined>(product.sizes?.[2]);
  const [color, setColor] = useState<string | undefined>(product.colors?.[0]);
  const saved = isSaved(product.id);
  const outOfStock = product.stockQuantity === 0;
  const maxQty = Math.min(10, product.stockQuantity ?? 10);

  const onAddToCart = () => {
    addItem(product.id, qty);
    showToast(`${product.name} added to bag`);
  };

  const onToggleWishlist = () => {
    toggle(product.id);
    showToast(saved ? "Removed from wishlist" : "Saved to wishlist", "info");
  };

  return (
    <div className="space-y-7">
      {/* Options */}
      {product.colors?.length ? (
        <fieldset>
          <legend className="text-xs font-medium uppercase tracking-[0.14em] text-warm-grey">
            Colour{color ? ` — ${color}` : ""}
          </legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {product.colors.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setColor(option)}
                aria-pressed={color === option}
                className={cn(
                  "rounded-sm border px-4 py-2 text-sm transition-colors",
                  color === option
                    ? "border-espresso bg-soft/60 text-espresso"
                    : "border-border bg-surface text-warm-grey hover:border-espresso/40",
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </fieldset>
      ) : null}

      {product.sizes?.length ? (
        <fieldset>
          <legend className="text-xs font-medium uppercase tracking-[0.14em] text-warm-grey">
            Size{size ? ` — ${size}` : ""}
          </legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {product.sizes.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setSize(option)}
                aria-pressed={size === option}
                className={cn(
                  "min-w-12 rounded-sm border px-3 py-2 text-sm transition-colors",
                  size === option
                    ? "border-espresso bg-espresso text-ivory"
                    : "border-border bg-surface text-espresso hover:border-espresso/40",
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </fieldset>
      ) : null}

      {/* Quantity + actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="inline-flex items-center rounded-sm border border-border">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
            className="inline-flex h-11 w-11 items-center justify-center text-espresso transition-colors hover:bg-soft/60"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          <span aria-live="polite" className="w-10 text-center text-sm font-medium">
            {qty}
          </span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
            aria-label="Increase quantity"
            className="inline-flex h-11 w-11 items-center justify-center text-espresso transition-colors hover:bg-soft/60"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        {outOfStock ? (
          <Button disabled className="flex-1">
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            Out of Stock
          </Button>
        ) : (
          <Button onClick={onAddToCart} className="flex-1">
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            Add to Bag — {formatPriceINR(product.price * qty)}
          </Button>
        )}
        <Button
          variant="outline"
          size="md"
          onClick={onToggleWishlist}
          aria-pressed={saved}
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          className="px-4"
        >
          <Heart className={cn("h-4 w-4", saved && "fill-sand text-sand")} aria-hidden="true" />
        </Button>
      </div>

      {product.customizable ? (
        <div className="rounded-md border border-sand/40 bg-sand/10 p-4">
          <div className="flex items-start gap-3">
            <PenTool className="mt-0.5 h-4 w-4 shrink-0 text-sand" aria-hidden="true" />
            <div className="text-sm">
              <p className="font-medium text-espresso">Customizable in the Studio</p>
              <p className="mt-1 text-warm-grey">
                Put your own artwork or a community design on this piece before
                ordering.
              </p>
              <Link
                href={`/design-studio?product=${product.slug}`}
                className="mt-2 inline-flex items-center gap-1.5 font-medium text-espresso underline-offset-4 hover:text-sand hover:underline"
              >
                Open in Design Studio
              </Link>
            </div>
          </div>
          <Badge variant="customizable" className="mt-3" />
        </div>
      ) : null}
    </div>
  );
}
