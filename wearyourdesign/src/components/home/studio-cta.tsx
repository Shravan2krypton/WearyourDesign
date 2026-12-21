import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Layers, Palette, Shirt } from "lucide-react";

import { Reveal } from "@/components/shared/reveal";
import { Container } from "@/components/ui/container";
import { ASSETS } from "@/config/assets";

const features = [
  {
    icon: Palette,
    title: "Colour & material",
    text: "Preview garments, leather goods, and metals in real time with curated swatches.",
  },
  {
    icon: Shirt,
    title: "Interactive print studio",
    text: "Upload artwork, layer curved text, vector graphics, patterns, and pro templates.",
  },
  {
    icon: Layers,
    title: "Save & add to bag",
    text: "Persist front and back designs, export high-res previews, and edit anytime.",
  },
];

export function StudioCta() {
  return (
    <section aria-labelledby="studio-cta-heading" className="bg-contrast py-20 text-ivory sm:py-28">
      <Container className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-6">
          <p className="wyd-eyebrow wyd-eyebrow--sand">WYD Design Studio</p>
          <h2
            id="studio-cta-heading"
            className="mt-4 font-serif text-4xl font-medium leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl"
          >
            Don&apos;t Just Wear It.{" "}
            <span className="italic text-sand">Create It.</span>
          </h2>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-ivory/75 sm:text-lg">
            Turn your imagination into something you can actually wear. Design
            on front and back views, snap layers to center, export transparent
            artwork, and send it straight to your bag.
          </p>
          <ul className="mt-8 space-y-4">
            {features.map((feature) => (
              <li
                key={feature.title}
                className="flex gap-4 rounded-md border border-ivory/10 bg-ivory/5 p-4"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-sand/15 text-sand">
                  <feature.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-serif text-lg font-medium text-ivory">
                    {feature.title}
                  </h3>
                  <p className="mt-0.5 text-sm leading-relaxed text-ivory/65">
                    {feature.text}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/design-studio"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-sm bg-ivory px-7 text-sm font-medium text-espresso transition-colors hover:bg-sand"
            >
              Enter Design Studio
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/community"
              className="inline-flex h-12 items-center justify-center rounded-sm border border-ivory/25 px-7 text-sm font-medium text-ivory transition-colors hover:border-ivory/60"
            >
              See community designs
            </Link>
          </div>
        </Reveal>

        <Reveal delay={0.14} className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-md border border-ivory/15 bg-ivory/5">
            <div className="relative aspect-[16/10] w-full">
              <Image
                src={ASSETS.banners.studioPromo}
                alt="WearYourDesign atelier workspace featuring folded organic cotton garments, fabric swatches, brass tailoring scissors, and thread spools"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-ivory/10 bg-contrast/90 px-5 py-3.5 text-xs text-ivory/75">
              <span>13 customizable silhouettes · Front &amp; back views</span>
              <span className="font-medium uppercase tracking-[0.16em] text-sand">
                Live Canvas
              </span>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
