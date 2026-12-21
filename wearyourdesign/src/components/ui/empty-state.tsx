import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: LucideIcon;
  /** Optional editorial illustration path from ASSETS.illustrations. */
  illustrationSrc?: string;
  illustrationAlt?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  illustrationSrc,
  illustrationAlt,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4 rounded-md border border-dashed border-border bg-surface/70 px-6 py-14 text-center",
        className,
      )}
    >
      {illustrationSrc ? (
        <div className="relative h-40 w-52 overflow-hidden">
          <Image
            src={illustrationSrc}
            alt={illustrationAlt ?? title}
            fill
            sizes="208px"
            className="object-contain"
            unoptimized={illustrationSrc.endsWith(".svg")}
          />
        </div>
      ) : Icon ? (
        <Icon className="h-8 w-8 text-warm-grey" aria-hidden="true" />
      ) : null}
      <h3 className="font-serif text-2xl font-medium text-espresso">{title}</h3>
      {description ? (
        <p className="max-w-sm text-sm leading-relaxed text-warm-grey">{description}</p>
      ) : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
