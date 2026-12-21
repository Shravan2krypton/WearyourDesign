"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Heart, Repeat2 } from "lucide-react";
import { motion } from "motion/react";

import { Reveal } from "@/components/shared/reveal";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ASSETS } from "@/config/assets";
import { communityDesigns } from "@/data/designs";
import { categoryBySlug } from "@/data/products";

export function CommunityShowcase() {
  const featured = communityDesigns.slice(0, 4);

  return (
    <section aria-labelledby="community-heading" className="py-16 sm:py-24">
      <Container>
        <Reveal>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Community gallery"
              title={
                <>
                  Created by You.{" "}
                  <span className="italic text-sand">Inspired by Everyone.</span>
                </>
              }
              description="Real designs from WYD makers — remix them, wear them, or submit your own to the Studio."
            />
            <Link
              href="/community"
              className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-espresso underline-offset-4 transition-colors hover:text-sand hover:underline"
            >
              Explore community
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="relative mt-10 overflow-hidden rounded-md border border-border bg-soft">
            <div className="relative aspect-[21/9] min-h-[200px] w-full sm:aspect-[16/6]">
              <Image
                src={ASSETS.banners.communityCampaign}
                alt="Independent fashion designers collaborating over neutral fabric swatches, leather samples, and brushed brass jewellery"
                fill
                sizes="100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-contrast/60 via-contrast/15 to-transparent" />
              <div className="absolute bottom-5 left-6 right-6 flex flex-col gap-2 text-ivory sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-ivory/80">
                    Maker Collective
                  </p>
                  <p className="mt-1 font-serif text-2xl font-medium sm:text-3xl">
                    Remix archival drops or publish your own.
                  </p>
                </div>
                <Link
                  href="/design-studio"
                  className="inline-flex h-10 shrink-0 items-center justify-center rounded-sm bg-ivory px-5 text-xs font-medium uppercase tracking-[0.14em] text-espresso transition-colors hover:bg-sand"
                >
                  Start a remix
                </Link>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((design, index) => (
            <motion.article
              key={design.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="group"
            >
              <div className="relative overflow-hidden rounded-md border border-border">
                <ImagePlaceholder
                  {...design.image}
                  aspect="aspect-[4/5]"
                  className="transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                />
                <span className="absolute left-3 top-3 rounded-sm bg-surface/85 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-espresso backdrop-blur-sm">
                  {categoryBySlug.get(design.category)?.name}
                </span>
              </div>
              <div className="flex items-start justify-between gap-3 px-1 pt-4">
                <div className="min-w-0">
                  <h3 className="truncate font-serif text-lg font-medium text-espresso">
                    {design.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-warm-grey">
                    by {design.designer.name}{" "}
                    <span className="text-warm-grey/60">{design.designer.handle}</span>
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3 text-xs text-warm-grey">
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
            </motion.article>
          ))}
        </div>
      </Container>
    </section>
  );
}
