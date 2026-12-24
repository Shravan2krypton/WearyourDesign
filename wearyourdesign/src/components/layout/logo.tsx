import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";

/**
 * WYD brand mark — a single thread stitched into a "W", with a dashed
 * thread tail and warm-sand accent. `tone` adapts the stitch to light
 * (espresso) or dark (ivory) surfaces; the sand accent stays constant.
 */
export function LogoMark({
  className,
  tone = "dark",
}: {
  className?: string;
  tone?: "dark" | "light";
}) {
  const stitch = tone === "light" ? "#F6F1E9" : "#22201E";
  return (
    <svg
      viewBox="0 0 48 48"
      className={cn("h-9 w-9 shrink-0", className)}
      aria-hidden="true"
      focusable="false"
    >
      {/* Stitch-W: one continuous thread */}
      <path
        d="M10 13 L16.5 35 L24 21 L31.5 35 L38 13"
        fill="none"
        stroke={stitch}
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Thread tail — dashed stitch trailing off the final point */}
      <path
        d="M38 13 C 43 9, 46 10, 46.5 13.5"
        fill="none"
        stroke="#B58B62"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray="1.5 4"
      />
      {/* Accent dot — the thread's needle-stop / button */}
      <circle cx="44.5" cy="15.5" r="2.6" fill="#B58B62" />
    </svg>
  );
}

interface LogoProps {
  /** "dark" for light backgrounds, "light" for dark backgrounds. */
  tone?: "dark" | "light";
  /** Show the "Wear Your Design" caption beside the wordmark. */
  showCaption?: boolean;
  className?: string;
}

/** Full horizontal lockup: mark + WYD wordmark (+ optional caption). */
export function Logo({ tone = "dark", showCaption = true, className }: LogoProps) {
  const text = tone === "light" ? "text-ivory" : "text-espresso";
  const caption = tone === "light" ? "text-ivory/60" : "text-warm-grey";
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark tone={tone} className="h-8 w-8" />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-serif text-[1.65rem] font-semibold tracking-tight",
            text,
          )}
        >
          {siteConfig.shortName}
        </span>
        {showCaption ? (
          <span
            className={cn(
              "mt-1 hidden text-[9px] font-medium uppercase tracking-[0.24em] sm:block",
              caption,
            )}
          >
            {siteConfig.name.replace("WearYourDesign", "Wear Your Design")}
          </span>
        ) : null}
      </span>
    </span>
  );
}
