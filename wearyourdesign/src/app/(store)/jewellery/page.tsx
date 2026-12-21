import type { Metadata } from "next";

import { CategoryPage } from "@/components/products/category-page";
import { getProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Jewellery",
  description:
    "Hand-finished metals and stones — minimalist pieces designed to be stacked, layered and personalised.",
};

export const revalidate = 60;

export default async function JewelleryPage() {
  const items = await getProducts("jewellery");
  return <CategoryPage category="jewellery" items={items} />;
}
