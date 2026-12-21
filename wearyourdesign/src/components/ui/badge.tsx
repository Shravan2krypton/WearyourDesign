import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const badgeClasses = {
  new: "bg-sand/15 text-espresso border-sand/40",
  bestseller: "bg-contrast text-ivory border-contrast",
  limited: "bg-soft text-espresso border-border",
  customizable: "bg-surface text-warm-grey border-border",
} as const;

const badgeLabels = {
  new: "New",
  bestseller: "Bestseller",
  limited: "Limited",
  customizable: "Customizable",
} as const;

interface BadgeProps {
  variant?: keyof typeof badgeClasses;
  label?: string;
  className?: string;
  children?: ReactNode;
}

export function Badge({ variant, label, className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em]",
        variant ? badgeClasses[variant] : "border-border bg-surface text-warm-grey",
        className,
      )}
    >
      {children ?? (variant ? badgeLabels[variant] : label)}
    </span>
  );
}
