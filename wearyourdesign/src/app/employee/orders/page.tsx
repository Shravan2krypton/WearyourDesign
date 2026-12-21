"use client";

import { AuthGate } from "@/components/auth/auth-gate";
import { DashboardTable } from "@/components/dashboards/dashboard-table";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/shared/reveal";
import { useOrders } from "@/features/orders/orders-context";
import { formatPriceINR } from "@/lib/utils";

function EmployeeOrders() {
  const { allOrders, hydrated } = useOrders();

  return (
    <>
      <section className="border-b border-border bg-surface">
        <Container className="py-12 sm:py-16">
          <Reveal>
            <SectionHeading
              eyebrow="Internal · Employee"
              title={
                <>
                  Order <span className="italic text-sand">processing</span>
                </>
              }
              description="All customer and sample orders in fulfilment."
            />
          </Reveal>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container>
          {!hydrated ? (
            <p className="text-sm text-warm-grey">Loading orders…</p>
          ) : (
            <DashboardTable caption="Orders" head={["Order", "Placed", "Items", "City", "Total", "Status"]}>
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
                    <span className="rounded-sm border border-border bg-soft/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-warm-grey">
                      {order.status}
                    </span>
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

export default function EmployeeOrdersPage() {
  return (
    <AuthGate roles={["employee", "admin"]}>
      <EmployeeOrders />
    </AuthGate>
  );
}
