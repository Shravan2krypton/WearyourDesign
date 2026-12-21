"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, PackageSearch } from "lucide-react";

import { AuthGate } from "@/components/auth/auth-gate";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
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

const STATUS_STEPS: OrderStatus[] = ["placed", "confirmed", "manufacturing", "shipped", "delivered"];

function OrderDetail() {
  const params = useParams<{ id: string }>();
  const { allOrders, hydrated } = useOrders();
  const order = allOrders.find((o) => o.id === params.id || o.number === params.id);

  if (!hydrated) {
    return (
      <Container className="py-16">
        <p className="text-sm text-warm-grey">Loading order…</p>
      </Container>
    );
  }

  if (!order) {
    return (
      <Container className="py-16">
        <EmptyState
          icon={PackageSearch}
          title="Order not found"
          description="We couldn't find that order — it may belong to a different account or preview session."
          action={<Button href="/orders">Back to orders</Button>}
        />
      </Container>
    );
  }

  const stepIndex = order.status === "cancelled" ? -1 : STATUS_STEPS.indexOf(order.status);

  return (
    <Container className="py-12 sm:py-16">
      <Link href="/orders" className="inline-flex items-center gap-1.5 text-sm text-warm-grey transition-colors hover:text-espresso">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All orders
      </Link>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="wyd-eyebrow">Order</p>
          <h1 className="mt-1 font-serif text-3xl font-medium tracking-tight text-espresso sm:text-4xl">
            {order.number}
          </h1>
          <p className="mt-1 text-sm text-warm-grey">
            Placed {new Date(order.placedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <Badge variant={statusVariant[order.status]}>{order.status}</Badge>
      </div>

      {/* Status timeline */}
      {order.status !== "cancelled" ? (
        <ol className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-5" aria-label="Order progress">
          {STATUS_STEPS.map((step, i) => {
            const done = i <= stepIndex;
            const current = i === stepIndex;
            return (
              <li key={step} className="flex flex-col items-center gap-2 text-center">
                <span
                  className={
                    "flex h-9 w-9 items-center justify-center rounded-full border text-xs font-semibold " +
                    (done
                      ? "border-sand bg-sand text-espresso"
                      : "border-border bg-surface text-warm-grey/50")
                  }
                  aria-current={current ? "step" : undefined}
                >
                  {i + 1}
                </span>
                <span className={"text-[11px] font-medium uppercase tracking-[0.1em] " + (done ? "text-espresso" : "text-warm-grey/60")}>
                  {step}
                </span>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="mt-8 rounded-sm border border-red-800/30 bg-red-800/5 px-4 py-3 text-sm text-red-800">
          This order was cancelled.
        </p>
      )}

      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="font-serif text-2xl font-medium text-espresso">Items</h2>
          <ul className="mt-4 divide-y divide-border rounded-md border border-border bg-surface">
            {order.items.map((item) => (
              <li key={item.productId + item.name} className="flex items-center justify-between gap-4 px-5 py-4">
                <div className="min-w-0">
                  <p className="font-medium text-espresso">{item.name}</p>
                  <p className="text-xs text-warm-grey">Qty {item.qty}{item.designTitle ? ` · ${item.designTitle}` : ""}</p>
                </div>
                <span className="shrink-0 text-sm font-medium text-espresso">
                  {formatPriceINR(item.unitPrice * item.qty)}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-5">
          <h2 className="font-serif text-2xl font-medium text-espresso">Delivery</h2>
          <address className="mt-4 rounded-md border border-border bg-surface p-5 text-sm not-italic leading-relaxed text-warm-grey">
            <p className="font-medium text-espresso">{order.address.label}</p>
            <p>{order.address.line1}</p>
            {order.address.line2 ? <p>{order.address.line2}</p> : null}
            <p>
              {order.address.city}, {order.address.state} {order.address.pincode}
            </p>
          </address>
          <div className="mt-4 flex items-center justify-between rounded-md border border-border bg-soft/40 px-5 py-4">
            <span className="text-sm text-warm-grey">Order total</span>
            <span className="font-serif text-2xl font-medium text-espresso">{formatPriceINR(order.total)}</span>
          </div>
        </div>
      </div>
    </Container>
  );
}

export default function OrderDetailPage() {
  return (
    <AuthGate roles={["customer"]}>
      <OrderDetail />
    </AuthGate>
  );
}
