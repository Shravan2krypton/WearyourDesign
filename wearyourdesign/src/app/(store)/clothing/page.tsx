import type { Metadata } from "next";

import { CategoryPage } from "@/components/products/category-page";
import { getProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Clothing",
  description:
    "Relaxed, editorial clothing in natural fibres — ready-to-wear pieces you can personalize in the WYD Design Studio.",
};

export const revalidate = 60;

export default async function ClothingPage() {
  const items = await getProducts("clothing");
  return <CategoryPage category="clothing" items={items} />;
}
