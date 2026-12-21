import type { ElementType, ReactNode } from "react";

import { cn } from "@/lib/utils";

type ContainerSize = "default" | "narrow" | "wide";

interface ContainerProps {
  children: ReactNode;
  className?: string;
  size?: ContainerSize;
  as?: ElementType;
}

const sizeClasses: Record<ContainerSize, string> = {
  narrow: "max-w-4xl",
  default: "max-w-[1440px]",
  wide: "max-w-[1600px]",
};

/**
 * Responsive horizontal layout container keeping consistent gutters across
 * mobile (320px+), tablet (768px+), laptop (1024px+), and desktop (1440px+).
 */
export function Container({
  children,
  className,
  size = "default",
  as: Component = "div",
}: ContainerProps) {
  return (
    <Component
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-10 xl:px-14",
        sizeClasses[size],
        className,
      )}
    >
      {children}
    </Component>
  );
}
