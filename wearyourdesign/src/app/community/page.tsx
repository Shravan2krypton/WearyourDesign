import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Heart, PenTool, Repeat2 } from "lucide-react";

import { Reveal } from "@/components/shared/reveal";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ASSETS } from "@/config/assets";
import { communityDesigns } from "@/data/designs";
import { categoryBySlug } from "@/data/products";

export const metadata: Metadata = {
  title: "Community",
  description:
    "Discover designs created by the WYD community — remix them in the Design Studio or wear them as-is.",
};

const remixProductSlugByCategory = {
  clothing: "the-blank-canvas-tee",
  accessories: "the-nomad-tote",
  jewellery: "the-custom-signet-ring",
} as const;

export default function CommunityPage() {
  return (
    <>
      <section className="border-b border-border bg-surface">
        <Container className="py-14 sm:py-20">
          <Reveal>
            <SectionHeading
              eyebrow="Community gallery"
              title={
                <>
                  Made by the <span className="italic text-sand">community</span>
                </>
              }
              description="Every design here started as someone's idea in the Studio. Like it, remix it, or submit your own — the best ones make it into the next drop."
              align="center"
            />
          </Reveal>

          <Reveal delay={0.1}>
            <div className="relative mt-10 overflow-hidden rounded-md border border-border bg-soft">
              <div className="relative aspect-[21/9] min-h-[200px] w-full sm:aspect-[16/6]">
                <Image
                  src={ASSETS.banners.communityCampaign}
                  alt="Independent fashion designers collaborating over neutral fabric swatches, leather samples, and brushed brass jewellery"
                  fill
                  priority
                  sizes="100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-contrast/65 via-contrast/15 to-transparent" />
                <div className="absolute bottom-5 left-6 right-6 flex flex-col gap-3 text-ivory sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-ivory/80">
                      Maker Collective
                    </p>
                    <p className="mt-1 font-serif text-2xl font-medium sm:text-3xl">
                      Turn your sketch into a wearable piece.
                    </p>
                  </div>
                  <Link
                    href="/design-studio"
                    className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-sm bg-ivory px-5 text-xs font-medium uppercase tracking-[0.14em] text-espresso transition-colors hover:bg-sand"
                  >
                    <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
                    Open Design Studio
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="py-14 sm:py-20" aria-label="Community designs">
        <Container>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {communityDesigns.map((design) => (
              <article
                key={design.id}
                className="group overflow-hidden rounded-md border border-border bg-surface"
              >
                <div className="relative overflow-hidden">
                  <ImagePlaceholder
                    {...design.image}
                    aspect="aspect-[4/3]"
                    className="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <span className="absolute left-3 top-3 rounded-sm bg-surface/85 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-espresso backdrop-blur-sm">
                    {categoryBySlug.get(design.category)?.name}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 p-5">
                  <div className="min-w-0">
                    <h2 className="truncate font-serif text-xl font-medium text-espresso">
                      {design.title}
                    </h2>
                    <p className="mt-1 text-xs text-warm-grey">
                      by {design.designer.name}{" "}
                      <span className="text-warm-grey/60">{design.designer.handle}</span>
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-4 text-xs text-warm-grey">
                    <span className="inline-flex items-center gap-1">
                      <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                      {design.likes}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Repeat2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {design.remixes}
                    </span>
                  </div>
                </div>
                <div className="border-t border-border px-5 py-4">
                  <Link
                    href={`/design-studio?product=${remixProductSlugByCategory[design.category]}`}
                    className="text-sm font-medium text-espresso underline-offset-4 transition-colors hover:text-sand hover:underline"
                  >
                    Remix this design →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
