"use client";

import Link from "next/link";

import { AuthGate } from "@/components/auth/auth-gate";
import { DashboardTable } from "@/components/dashboards/dashboard-table";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/shared/reveal";
import { useOrders } from "@/features/orders/orders-context";
import { formatPriceINR } from "@/lib/utils";

function AdminOrders() {
  const { allOrders, hydrated } = useOrders();

  return (
    <>
      <section className="border-b border-border bg-surface">
        <Container className="py-12 sm:py-16">
          <Reveal>
            <SectionHeading
              eyebrow="Internal · Admin"
              title={
                <>
                  All <span className="italic text-sand">orders</span>
                </>
              }
              description="Placed orders plus sample data — shared with the employee fulfilment view."
            />
          </Reveal>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container>
          {!hydrated ? (
            <p className="text-sm text-warm-grey">Loading orders…</p>
          ) : (
            <DashboardTable caption="All orders" head={["Order", "Placed", "Items", "Customer city", "Total", "Status"]}>
              {allOrders.map((order) => (
                <tr key={order.id} className="hover:bg-soft/30">
                  <td className="px-5 py-4 font-medium text-espresso">{order.number}</td>
                  <td className="px-5 py-4 text-warm-grey">
                    {new Date(order.placedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </td>
                  <td className="px-5 py-4 text-warm-grey">
                    {order.items.reduce((sum, i) => sum + i.qty, 0)}
                  </td>
                  <td className="px-5 py-4 text-warm-grey">{order.address.city}</td>
                  <td className="px-5 py-4 text-espresso">{formatPriceINR(order.total)}</td>
                  <td className="px-5 py-4">
                    <Link href={`/orders/${order.id}`} className="text-sm font-medium text-espresso hover:text-sand">
                      {order.status} →
                    </Link>
                  </td>
                </tr>
              ))}
            </DashboardTable>
          )}
        </Container>
      </section>
    </>
  );
}

export default function AdminOrdersPage() {
  return (
    <AuthGate roles={["admin"]}>
      <AdminOrders />
    </AuthGate>
  );
}
