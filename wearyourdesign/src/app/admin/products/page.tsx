import type { Metadata } from "next";
import Link from "next/link";

import { AuthGate } from "@/components/auth/auth-gate";
import { DashboardTable } from "@/components/dashboards/dashboard-table";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/shared/reveal";
import { getProducts } from "@/lib/catalog";
import { formatPriceINR } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Products · Admin",
  description: "Product catalogue overview for WYD administrators.",
};

export const revalidate = 60;

async function ProductsTable() {
  const items = await getProducts();
  return (
    <>
      <DashboardTable caption="Products" head={["Product", "Category", "Price", "Badge", ""]}>
        {items.map((product) => (
          <tr key={product.id} className="hover:bg-soft/30">
            <td className="px-5 py-4">
              <Link href={`/product/${product.slug}`} className="font-medium text-espresso hover:text-sand">
                {product.name}
              </Link>
              <span className="block text-xs text-warm-grey">/{product.slug}</span>
            </td>
            <td className="px-5 py-4 text-warm-grey">{product.category}</td>
            <td className="px-5 py-4 text-espresso">{formatPriceINR(product.price)}</td>
            <td className="px-5 py-4 text-warm-grey">{product.badge ?? "—"}</td>
            <td className="px-5 py-4 text-right">
              <Link href={`/product/${product.slug}`} className="text-sm font-medium text-espresso hover:text-sand">
                View
              </Link>
            </td>
          </tr>
        ))}
      </DashboardTable>
      <p className="mt-4 text-xs text-warm-grey">
        {items.length} products · sourced from Neon PostgreSQL
      </p>
    </>
  );
}

export default function AdminProductsPage() {
  return (
    <AuthGate roles={["admin"]}>
      <section className="border-b border-border bg-surface">
        <Container className="py-12 sm:py-16">
          <Reveal>
            <SectionHeading
              eyebrow="Internal · Admin"
              title={
                <>
                  Product <span className="italic text-sand">catalogue</span>
                </>
              }
              description="Live catalog from the database across clothing, accessories and jewellery."
            />
          </Reveal>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container>
          <ProductsTable />
        </Container>
      </section>
    </AuthGate>
  );
}
