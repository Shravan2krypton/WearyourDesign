import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Container } from "@/components/ui/container";
import { LogoMark } from "@/components/layout/logo";
import { siteConfig } from "@/config/site";

export default function NotFound() {
  return (
    <section className="flex flex-1 items-center py-24 sm:py-32">
      <Container size="narrow" className="text-center">
        <div className="mb-5 flex justify-center">
          <LogoMark className="h-12 w-12" />
        </div>
        <p className="wyd-eyebrow mb-4">{siteConfig.shortName} · 404</p>
        <h1 className="font-serif text-5xl font-medium leading-[1.08] tracking-tight text-espresso sm:text-6xl md:text-7xl">
          Page not found
        </h1>
        <p className="mx-auto mt-6 max-w-md text-base leading-relaxed text-warm-grey">
          The piece or page you were looking for is not available right now.
          Return to the foundation preview to continue exploring {siteConfig.name}.
        </p>
        <div className="mt-10 flex justify-center">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-contrast px-6 py-3 text-sm font-medium tracking-wide text-ivory transition-colors hover:bg-espresso"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
      </Container>
    </section>
  );
}
