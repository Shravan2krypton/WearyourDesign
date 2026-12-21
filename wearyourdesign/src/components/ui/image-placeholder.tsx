import Image from "next/image";

import type { ImagePlaceholder as ImagePlaceholderData } from "@/types";
import { cn } from "@/lib/utils";

interface ImagePlaceholderProps extends ImagePlaceholderData {
  /** Tailwind aspect-ratio utility, e.g. "aspect-[3/4]". */
  aspect?: string;
  className?: string;
  /** Optional caption shown beneath the label inside the frame. */
  caption?: string;
}

/**
 * Renders real artwork when `src` is provided (Phase 1 ships generated SVG
 * editorial assets under /public/images), otherwise falls back to the tonal
 * gradient placeholder so no visual can ever 404.
 */
export function ImagePlaceholder({
  src,
  label,
  tone,
  aspect = "aspect-[3/4]",
  className,
  caption,
}: ImagePlaceholderProps) {
  const alt = caption ? `${label} — ${caption}` : label;

  if (src) {
    return (
      <div
        className={cn("relative w-full overflow-hidden bg-soft", aspect, className)}
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          className="object-cover"
          unoptimized={src.endsWith(".svg")}
        />
        {caption ? (
          <span className="absolute bottom-3 left-3 rounded-sm bg-surface/85 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-espresso backdrop-blur-sm">
            {caption}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={cn(
        "relative flex w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br p-6 text-center",
        tone,
        aspect,
        className,
      )}
    >
      {/* subtle textile-like texture via layered radial highlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(255,255,255,0.28),transparent_55%)]"
      />
      <span className="relative font-serif text-xl italic leading-snug text-espresso/80 sm:text-2xl">
        {label}
      </span>
      {caption ? (
        <span className="relative mt-2 text-[10px] font-medium uppercase tracking-[0.2em] text-espresso/50">
          {caption}
        </span>
      ) : null}
    </div>
  );
}
