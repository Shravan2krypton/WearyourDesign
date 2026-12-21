"use client";

import Link from "next/link";
import { ChevronRight, Package } from "lucide-react";

import { AuthGate } from "@/components/auth/auth-gate";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/shared/reveal";
import { useOrders } from "@/features/orders/orders-context";
import { formatPriceINR } from "@/lib/utils";
import type { OrderStatus } from "@/types";

const statusVariant: Record<OrderStatus, "new" | "bestseller" | "limited" | "customizable"> = {
  placed: "customizable",
  confirmed: "new",
  manufacturing: "limited",
  shipped: "bestseller",
  delivered: "new",
  cancelled: "limited",
};

function OrdersList() {
  const { allOrders, hydrated } = useOrders();

  return (
    <>
      <section className="border-b border-border bg-surface">
        <Container className="py-12 sm:py-16">
          <Reveal>
            <SectionHeading
              eyebrow="Order history"
              title={
                <>
                  My <span className="italic text-sand">orders</span>
                </>
              }
              description="Orders you place in this preview are saved on this device alongside sample orders."
            />
          </Reveal>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container>
          {!hydrated ? (
            <p className="text-sm text-warm-grey">Loading orders…</p>
          ) : allOrders.length === 0 ? (
            <EmptyState
              icon={Package}
              title="No orders yet"
              description="When you place an order it will appear here with live status updates."
            />
          ) : (
            <ul className="space-y-6">
              {allOrders.map((order) => (
                <li key={order.id}>
                  <Link
                    href={`/orders/${order.id}`}
                    className="block overflow-hidden rounded-md border border-border bg-surface transition-colors hover:border-sand/50"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-soft/40 px-5 py-3.5">
                      <div className="flex items-center gap-3 text-sm">
                        <span className="font-semibold text-espresso">{order.number}</span>
                        <span className="text-warm-grey">
                          {new Date(order.placedAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={statusVariant[order.status]}>{order.status}</Badge>
                        <ChevronRight className="h-4 w-4 text-warm-grey" aria-hidden="true" />
                      </div>
                    </div>
                    <ul className="divide-y divide-border">
                      {order.items.map((item) => (
                        <li key={item.productId + (item.designId ?? "") + item.name} className="flex items-center justify-between gap-4 px-5 py-4">
                          <div className="min-w-0">
                            <p className="truncate font-medium text-espresso">{item.name}</p>
                            <p className="text-xs text-warm-grey">
                              Qty {item.qty}
                              {item.designTitle ? ` · Design: ${item.designTitle}` : ""}
                            </p>
                          </div>
                          <span className="shrink-0 text-sm font-medium text-espresso">
                            {formatPriceINR(item.unitPrice * item.qty)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="flex items-center justify-between border-t border-border px-5 py-3.5">
                      <p className="text-sm text-warm-grey">
                        Delivering to {order.address.city}, {order.address.state}
                      </p>
                      <p className="font-semibold text-espresso">{formatPriceINR(order.total)}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Container>
      </section>
    </>
  );
}

export default function OrdersPage() {
  return (
    <AuthGate roles={["customer"]}>
      <OrdersList />
    </AuthGate>
  );
}
