import type { Metadata } from "next";

import { CategoryPage } from "@/components/products/category-page";

export const metadata: Metadata = {
  title: "Jewellery",
  description:
    "Hand-finished metals and stones — minimalist jewellery designed to be stacked, layered and personalised.",
};

export default function JewelleryPage() {
  return <CategoryPage category="jewellery" />;
}
