import type { Metadata } from "next";

import { CategoryPage } from "@/components/products/category-page";
import { getProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Accessories",
  description:
    "Totes, belts, watches, caps and leather goods — the finishing details of every WYD look.",
};

export const revalidate = 60;

export default async function AccessoriesPage() {
  const items = await getProducts("accessories");
  return <CategoryPage category="accessories" items={items} />;
}
