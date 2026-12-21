import type { Metadata } from "next";

import { CategoryPage } from "@/components/products/category-page";

export const metadata: Metadata = {
  title: "Clothing",
  description:
    "Relaxed, editorial clothing in natural fibres — ready-to-wear pieces you can personalize in the WYD Design Studio.",
};

export default function ClothingPage() {
  return <CategoryPage category="clothing" />;
}
