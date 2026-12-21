"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, PenTool } from "lucide-react";
import { motion } from "motion/react";

import { ASSETS } from "@/config/assets";
import { Container } from "@/components/ui/container";
import { products } from "@/data/products";

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border bg-ivory" aria-label="Welcome">
      <Container className="grid grid-cols-1 items-center gap-10 py-12 sm:py-16 lg:grid-cols-12 lg:gap-10 lg:py-20">
        {/* Copy */}
        <div className="lg:col-span-5">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
            className="wyd-eyebrow"
          >
            WearYourDesign · Est. for the creatively minded
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease }}
            className="mt-5 font-serif text-5xl font-medium leading-[1.02] tracking-tight text-espresso sm:text-6xl lg:text-7xl"
          >
            Your Style.{" "}
            <span className="italic text-sand">Your Rules.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.16, ease }}
            className="mt-6 max-w-lg text-base leading-relaxed text-warm-grey sm:text-lg"
          >
            Discover editorial clothing, accessories and jewellery — or bring
            your own ideas to life in the interactive WYD Design Studio.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.24, ease }}
            className="mt-9 flex flex-col gap-3 sm:flex-row"
          >
            <Link
              href="/clothing"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-sm bg-contrast px-7 text-sm font-medium text-ivory transition-all hover:bg-espresso"
            >
              Explore Collection
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/design-studio"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-sm border border-espresso/25 bg-surface/60 px-7 text-sm font-medium text-espresso transition-all hover:border-espresso hover:bg-soft/60"
            >
              <PenTool className="h-4 w-4" aria-hidden="true" />
              Start Designing
            </Link>
          </motion.div>
        </div>

        {/* Visual */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.16, ease }}
          className="lg:col-span-7"
        >
          <div className="relative">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md border border-border bg-soft shadow-card">
              <Image
                src={ASSETS.hero.main}
                alt="WearYourDesign editorial campaign featuring models in cream linen overshirts, tailored espresso trousers, brass jewellery, and a structured tan leather tote"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover object-center"
              />
            </div>
            <div className="absolute -bottom-5 left-6 hidden rounded-sm border border-border bg-surface/95 px-5 py-3 shadow-card backdrop-blur-sm sm:block">
              <p className="font-serif text-lg italic text-espresso">The Atelier Edit</p>
              <p className="text-xs text-warm-grey">
                {products.length} pieces · 3 categories · Custom Studio
              </p>
            </div>
          </div>
        </motion.div>
      </Container>
    </section>
  );
}
