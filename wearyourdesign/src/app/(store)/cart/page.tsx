"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Minus, PenTool, Plus, ShoppingBag, Trash2 } from "lucide-react";

import { ASSETS } from "@/config/assets";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { cartLineKey, useCart } from "@/features/cart/cart-context";
import { categoryBySlug } from "@/data/products";
import { formatPriceINR } from "@/lib/utils";

const FREE_SHIPPING_THRESHOLD = 2499;

export default function CartPage() {
  const { items, count, subtotal, updateQty, removeItem, clear } = useCart();
  const { showToast } = useToast();

  const shipping = subtotal === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 150;
  const total = subtotal + shipping;

  return (
    <>
      <section className="border-b border-border bg-surface">
        <Container className="py-12 sm:py-16">
          <p className="wyd-eyebrow">Your selection</p>
          <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-espresso sm:text-5xl">
            Shopping <span className="italic text-sand">bag</span>
          </h1>
          <p className="mt-4 max-w-xl text-base text-warm-grey">
            {count === 0
              ? "Your bag is empty."
              : `${count} item${count === 1 ? "" : "s"} · subtotal ${formatPriceINR(subtotal)}`}
          </p>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container>
          {items.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              illustrationSrc={ASSETS.illustrations.emptyCart}
              illustrationAlt="Minimal line illustration of an empty WearYourDesign shopping bag"
              title="Your bag is empty"
              description="Beautiful things await — start with the new season edit or craft a custom piece in the Design Studio."
              action={
                <div className="flex flex-wrap justify-center gap-3">
                  <Button href="/clothing">Shop clothing</Button>
                  <Button href="/design-studio" variant="outline">
                    Open Design Studio
                  </Button>
                </div>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              {/* Items */}
              <ul className="space-y-6 lg:col-span-7">
                {items.map((line) => {
                  const key = cartLineKey(line);
                  const isCustom = Boolean(line.customDesignId || line.designPreview);
                  return (
                    <li
                      key={key}
                      className="flex gap-4 rounded-md border border-border bg-surface p-4 sm:gap-5"
                    >
                      <div className="relative w-24 shrink-0 overflow-hidden rounded-sm border border-border bg-ivory sm:w-28">
                        {line.designPreview ? (
                          <div className="relative aspect-[3/4] w-full">
                            <Image
                              src={line.designPreview}
                              alt={`Custom preview for ${line.designTitle ?? line.product.name}`}
                              fill
                              unoptimized
                              className="object-contain p-1"
                            />
                          </div>
                        ) : (
                          <Link
                            href={`/product/${line.product.slug}`}
                            className="block"
                            aria-label={`View ${line.product.name}`}
                          >
                            <ImagePlaceholder
                              {...line.product.image}
                              aspect="aspect-[3/4]"
                              caption={categoryBySlug.get(line.product.category)?.name}
                            />
                          </Link>
                        )}
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                href={
                                  line.customDesignId
                                    ? `/design-studio?designId=${line.customDesignId}`
                                    : `/product/${line.product.slug}`
                                }
                                className="font-serif text-lg font-medium text-espresso hover:text-sand"
                              >
                                {line.designTitle
                                  ? `${line.designTitle} — ${line.product.name}`
                                  : line.product.name}
                              </Link>
                              {isCustom ? (
                                <Badge variant="customizable">Custom Studio</Badge>
                              ) : null}
                            </div>
                            <p className="mt-0.5 text-xs uppercase tracking-[0.12em] text-warm-grey">
                              {categoryBySlug.get(line.product.category)?.name}
                              {line.size ? ` · Size ${line.size}` : ""}
                            </p>
                            {line.colorLabel ? (
                              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-warm-grey">
                                {line.colorHex ? (
                                  <span
                                    className="inline-block h-3 w-3 rounded-full border border-espresso/20"
                                    style={{ backgroundColor: line.colorHex }}
                                    aria-hidden="true"
                                  />
                                ) : null}
                                {line.colorLabel}
                                {line.customizationFee
                                  ? ` · Base ${formatPriceINR(line.product.price)} + Custom ${formatPriceINR(line.customizationFee)}`
                                  : ""}
                              </p>
                            ) : null}
                            {line.customDesignId ? (
                              <Link
                                href={`/design-studio?designId=${line.customDesignId}`}
                                className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-sand underline-offset-4 hover:text-espresso hover:underline"
                              >
                                <PenTool className="h-3 w-3" aria-hidden="true" />
                                Edit in Design Studio
                              </Link>
                            ) : null}
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              removeItem(line.productId, key);
                              showToast("Removed from bag", "info");
                            }}
                            aria-label={`Remove ${line.product.name} from bag`}
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm text-warm-grey transition-colors hover:bg-soft/60 hover:text-espresso"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="mt-auto flex items-center justify-between pt-4">
                          <div className="inline-flex items-center rounded-sm border border-border">
                            <button
                              type="button"
                              onClick={() => updateQty(line.productId, line.qty - 1, key)}
                              aria-label="Decrease quantity"
                              className="inline-flex h-9 w-9 items-center justify-center text-espresso hover:bg-soft/60"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span className="w-8 text-center text-sm font-medium">{line.qty}</span>
                            <button
                              type="button"
                              onClick={() => updateQty(line.productId, line.qty + 1, key)}
                              aria-label="Increase quantity"
                              className="inline-flex h-9 w-9 items-center justify-center text-espresso hover:bg-soft/60"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          <span className="text-sm font-semibold text-espresso">
                            {formatPriceINR(line.unitPrice * line.qty)}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Summary */}
              <aside className="lg:col-span-5">
                <div className="rounded-md border border-border bg-surface p-6 lg:sticky lg:top-28">
                  <h2 className="font-serif text-2xl font-medium text-espresso">Order summary</h2>
                  <dl className="mt-5 space-y-3 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-warm-grey">Subtotal</dt>
                      <dd className="font-medium text-espresso">{formatPriceINR(subtotal)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-warm-grey">Shipping</dt>
                      <dd className="font-medium text-espresso">
                        {shipping === 0 ? "Complimentary" : formatPriceINR(shipping)}
                      </dd>
                    </div>
                    <div className="flex justify-between border-t border-border pt-3 text-base">
                      <dt className="font-medium text-espresso">Total</dt>
                      <dd className="font-semibold text-espresso">{formatPriceINR(total)}</dd>
                    </div>
                  </dl>

                  {subtotal < FREE_SHIPPING_THRESHOLD ? (
                    <p className="mt-4 rounded-sm bg-soft/60 px-3 py-2 text-xs text-warm-grey">
                      Add {formatPriceINR(FREE_SHIPPING_THRESHOLD - subtotal)} more for
                      complimentary shipping.
                    </p>
                  ) : (
                    <p className="mt-4 rounded-sm bg-sand/10 px-3 py-2 text-xs text-espresso">
                      You&apos;ve unlocked complimentary shipping.
                    </p>
                  )}

                  <Button href="/checkout" className="mt-6 w-full">
                    Checkout · {formatPriceINR(total)}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-2 w-full"
                    onClick={() => {
                      clear();
                      showToast("Bag cleared", "info");
                    }}
                  >
                    Clear bag
                  </Button>
                  <p className="mt-4 text-center text-xs text-warm-grey">
                    Secure checkout preview — payments are not processed in Phase 1.
                  </p>
                </div>
              </aside>
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
