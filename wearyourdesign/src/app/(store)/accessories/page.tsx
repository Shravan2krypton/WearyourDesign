import type { Metadata } from "next";

import { CategoryPage } from "@/components/products/category-page";

export const metadata: Metadata = {
  title: "Accessories",
  description:
    "Totes, scarves and leather goods designed to layer into any WYD look.",
};

export default function AccessoriesPage() {
  return <CategoryPage category="accessories" />;
}
