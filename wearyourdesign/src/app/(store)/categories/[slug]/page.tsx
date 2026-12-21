import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CategoryPage } from "@/components/products/category-page";
import { categories } from "@/data/products";
import { getProducts } from "@/lib/catalog";
import type { ProductCategory } from "@/types";

interface CategorySlugPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return categories.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({ params }: CategorySlugPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = categories.find((c) => c.slug === slug);
  if (!category) return { title: "Category not found" };
  return { title: category.name, description: category.description };
}

export const revalidate = 60;

export default async function CategorySlugPage({ params }: CategorySlugPageProps) {
  const { slug } = await params;
  if (!categories.some((c) => c.slug === slug)) notFound();
  const items = await getProducts(slug);
  return <CategoryPage category={slug as ProductCategory} items={items} />;
}
