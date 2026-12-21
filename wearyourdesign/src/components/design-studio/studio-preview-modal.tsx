"use client";

import Image from "next/image";
import { Download, ShoppingBag, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { formatPriceINR } from "@/lib/utils";
import type { StudioProduct, StudioViewId } from "@/types/studio";

interface StudioPreviewModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  product: StudioProduct;
  colorLabel: string;
  colorHex: string;
  size?: string;
  previews: Partial<Record<StudioViewId, string>>;
  onExportComposite: () => void;
  onAddToCart: () => void;
}

export function StudioPreviewModal({
  open,
  onClose,
  title,
  product,
  colorLabel,
  colorHex,
  size,
  previews,
  onExportComposite,
  onAddToCart,
}: StudioPreviewModalProps) {
  const entries = product.views
    .map((v) => ({ view: v, src: previews[v.id] }))
    .filter((entry): entry is { view: typeof product.views[number]; src: string } => Boolean(entry.src));

  const totalPrice = product.basePrice + product.customizationFee;

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-contrast/60 p-4 backdrop-blur-xs"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Design Preview"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-md border border-border bg-surface shadow-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div>
                <p className="wyd-eyebrow">Studio Preview</p>
                <h2 className="mt-0.5 font-serif text-2xl font-medium text-espresso">
                  {title} — {product.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close preview"
                className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-border text-espresso hover:bg-soft/60"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-y-auto bg-ivory/70 p-6">
              <div
                className={
                  entries.length > 1
                    ? "grid grid-cols-1 gap-6 sm:grid-cols-2"
                    : "mx-auto max-w-sm"
                }
              >
                {entries.map(({ view, src }) => (
                  <figure
                    key={view.id}
                    className="overflow-hidden rounded-md border border-border bg-surface p-4"
                  >
                    <div className="relative aspect-[4/5] w-full bg-ivory/60">
                      <Image
                        src={src}
                        alt={`${title} — ${view.label} view`}
                        fill
                        unoptimized
                        className="object-contain p-2"
                      />
                    </div>
                    <figcaption className="mt-3 flex items-center justify-between text-xs text-warm-grey">
                      <span className="font-medium text-espresso">{view.label} View</span>
                      <span>{view.printZone.dimensionsLabel}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border bg-surface px-6 py-4">
              <div className="flex flex-wrap items-center gap-3 text-xs text-warm-grey">
                <span className="inline-flex items-center gap-1.5 font-medium text-espresso">
                  <span
                    className="inline-block h-3.5 w-3.5 rounded-full border border-espresso/20"
                    style={{ backgroundColor: colorHex }}
                    aria-hidden="true"
                  />
                  {colorLabel}
                </span>
                {size ? <span>· Size {size}</span> : null}
                <span>
                  · Base {formatPriceINR(product.basePrice)} + Custom{" "}
                  {formatPriceINR(product.customizationFee)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onExportComposite}
                  className="inline-flex h-10 items-center gap-1.5 rounded-sm border border-border px-4 text-xs font-medium text-espresso hover:bg-soft/60"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download PNG
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onAddToCart();
                  }}
                  className="inline-flex h-10 items-center gap-1.5 rounded-sm bg-contrast px-5 text-xs font-medium text-ivory hover:bg-espresso"
                >
                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                  Add to Bag · {formatPriceINR(totalPrice)}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
