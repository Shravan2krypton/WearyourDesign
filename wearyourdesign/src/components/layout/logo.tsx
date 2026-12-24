import Image from "next/image";

import { cn } from "@/lib/utils";

/**
 * Official WearYourDesign brand lockup (mark + wordmark), served from
 * /images/branding/. The artwork already contains the ivory background,
 * so it blends seamlessly on light surfaces; `tone="light"` wraps it in
 * an ivory chip for dark surfaces like the studio header and footer.
 */
const LOGO_SRC = "/images/branding/wear-your-design-logo.png";
const LOGO_WIDTH = 1000;
const LOGO_HEIGHT = 600;

function LockupImage({ className }: { className?: string }) {
  return (
    <Image
      src={LOGO_SRC}
      width={LOGO_WIDTH}
      height={LOGO_HEIGHT}
      alt="WearYourDesign"
      className={cn("h-10 w-auto", className)}
      priority={false}
    />
  );
}

/** Brand mark/lockup for compact contexts (auth screens, studio chrome, loaders). */
export function LogoMark({
  className,
  tone = "dark",
}: {
  className?: string;
  tone?: "dark" | "light";
}) {
  if (tone === "light") {
    return (
      <span className="inline-flex items-center rounded-md bg-ivory px-2 py-1">
        <LockupImage className={cn("h-7", className)} />
      </span>
    );
  }
  return <LockupImage className={className} />;
}

interface LogoProps {
  /** "dark" for light backgrounds, "light" for dark backgrounds. */
  tone?: "dark" | "light";
  className?: string;
}

/** Full brand lockup for primary chrome (header, footer). */
export function Logo({ tone = "dark", className }: LogoProps) {
  if (tone === "light") {
    return (
      <span className="inline-flex items-center rounded-md bg-ivory px-3 py-1.5">
        <LockupImage className={cn("h-9", className)} />
      </span>
    );
  }
  return <LockupImage className={cn("h-11", className)} />;
}
