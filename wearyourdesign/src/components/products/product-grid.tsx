import type { Product } from "@/types";

import { ProductCard } from "./product-card";

interface ProductGridProps {
  products: Product[];
  columns?: "3" | "4";
}

export function ProductGrid({ products, columns = "4" }: ProductGridProps) {
  return (
    <div
      className={
        columns === "3"
          ? "grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3"
          : "grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 xl:grid-cols-4"
      }
    >
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
