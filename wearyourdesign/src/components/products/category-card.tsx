"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";

import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import type { Category } from "@/types";

interface CategoryCardProps {
  category: Category;
  productCount: number;
}

export function CategoryCard({ category, productCount }: CategoryCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link
        href={`/${category.slug}`}
        className="group block overflow-hidden rounded-md border border-border bg-surface transition-shadow duration-300 hover:shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand"
        aria-label={`Explore ${category.name}`}
      >
        <div className="relative overflow-hidden">
          <ImagePlaceholder
            {...category.image}
            aspect="aspect-[4/5]"
            className="transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
          <span className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface/85 text-espresso opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:opacity-100">
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="flex items-end justify-between gap-4 p-5">
          <div>
            <h3 className="font-serif text-2xl font-medium text-espresso">
              {category.name}
            </h3>
            <p className="mt-1 text-sm text-warm-grey">{category.tagline}</p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-warm-grey/70">
              {productCount} pieces
            </p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
