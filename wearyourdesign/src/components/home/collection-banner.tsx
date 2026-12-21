import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Reveal } from "@/components/shared/reveal";
import { Container } from "@/components/ui/container";
import { ASSETS } from "@/config/assets";

export function CollectionBanner() {
  return (
    <section aria-labelledby="collection-banner-heading" className="py-12 sm:py-16">
      <Container>
        <Reveal>
          <div className="grid grid-cols-1 overflow-hidden rounded-md border border-border bg-surface lg:grid-cols-12">
            <div className="relative aspect-[16/9] lg:col-span-8 lg:aspect-auto lg:min-h-[420px]">
              <Image
                src={ASSETS.banners.featuredCollection}
                alt="Minimalist neutral capsule collection displayed on a brushed brass rack next to a travertine pedestal with a tan leather handbag and brass hoops"
                fill
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-4 lg:p-12">
              <p className="wyd-eyebrow">Capsule Edition</p>
              <h2
                id="collection-banner-heading"
                className="mt-3 font-serif text-3xl font-medium leading-[1.1] text-espresso sm:text-4xl"
              >
                Warm neutrals,{" "}
                <span className="italic text-sand">built to layer.</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-warm-grey sm:text-base">
                Organic cotton jerseys, washed linen overshirts, brushed brass
                jewellery, and vegetable-tanned leather — designed to live together
                and carry your personal mark.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/accessories"
                  className="inline-flex h-11 items-center gap-2 rounded-sm bg-contrast px-6 text-sm font-medium text-ivory transition-colors hover:bg-espresso"
                >
                  Shop Accessories
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/jewellery"
                  className="inline-flex h-11 items-center rounded-sm border border-border px-6 text-sm font-medium text-espresso transition-colors hover:border-espresso/40 hover:bg-soft/40"
                >
                  Jewellery
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
