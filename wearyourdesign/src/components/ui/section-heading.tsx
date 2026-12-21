import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  align?: "left" | "center";
  className?: string;
  dark?: boolean;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
  dark = false,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      {eyebrow ? (
        <p className={cn("wyd-eyebrow", dark && "text-ivory/60")}>{eyebrow}</p>
      ) : null}
      <h2
        className={cn(
          "mt-3 font-serif text-3xl font-medium leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl",
          dark ? "text-ivory" : "text-espresso",
        )}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={cn(
            "mt-4 text-base leading-relaxed sm:text-lg",
            dark ? "text-ivory/70" : "text-warm-grey",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
