import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ClipboardCheck, Package, ScrollText, Users, Wallet } from "lucide-react";

import { AuthGate } from "@/components/auth/auth-gate";
import { DashboardTable } from "@/components/dashboards/dashboard-table";
import { ReviewQueue } from "@/components/dashboards/review-queue";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/shared/reveal";
import { adminStats, employeeQueue, sampleOrders } from "@/data/orders";
import { formatPriceINR } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description: "WearYourDesign administration overview.",
};

const stats = [
  { label: "Revenue (MTD)", value: adminStats.revenue, icon: Wallet },
  { label: "Orders", value: adminStats.orders, icon: Package },
  { label: "Customers", value: adminStats.customers, icon: Users },
  { label: "Designs pending", value: adminStats.designsPendingReview, icon: ClipboardCheck },
];

function AdminDashboard() {
  return (
    <>
      <section className="border-b border-border bg-surface">
        <Container className="py-12 sm:py-16">
          <Reveal>
            <SectionHeading
              eyebrow="Internal · Admin"
              title={
                <>
                  Admin <span className="italic text-sand">dashboard</span>
                </>
              }
              description="Store-wide overview. All figures are Phase 1 sample data."
            />
          </Reveal>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container className="space-y-12">
          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-md border border-border bg-surface p-5">
                <stat.icon className="h-5 w-5 text-sand" aria-hidden="true" />
                <p className="mt-3 text-xs uppercase tracking-[0.14em] text-warm-grey">
                  {stat.label}
                </p>
                <p className="mt-1 font-serif text-2xl font-medium text-espresso">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Admin sections */}
          <nav aria-label="Admin sections">
            <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                { href: "/admin/products", label: "Products", icon: Package },
                { href: "/admin/orders", label: "Orders", icon: ClipboardCheck },
                { href: "/admin/users", label: "Users & staff", icon: Users },
                { href: "/admin/audit-logs", label: "Audit log", icon: ScrollText },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group flex items-center justify-between rounded-md border border-border bg-surface p-5 transition-colors hover:border-sand/50"
                  >
                    <span className="flex items-center gap-3">
                      <link.icon className="h-5 w-5 text-sand" aria-hidden="true" />
                      <span className="text-sm font-medium text-espresso">{link.label}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-warm-grey transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Review queue */}
          <div>
            <h2 className="mb-5 font-serif text-2xl font-medium text-espresso">
              Feasibility review queue
            </h2>
            <ReviewQueue initialRows={employeeQueue} />
          </div>

          {/* Recent orders */}
          <div>
            <h2 className="mb-5 font-serif text-2xl font-medium text-espresso">
              Recent orders
            </h2>
            <DashboardTable
              caption="Most recent orders"
              head={["Order", "Placed", "Items", "Total", "Status"]}
            >
              {sampleOrders.map((order) => (
                <tr key={order.id} className="hover:bg-soft/30">
                  <td className="px-5 py-4 font-medium text-espresso">{order.number}</td>
                  <td className="px-5 py-4 text-warm-grey">
                    {new Date(order.placedAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    })}
                  </td>
                  <td className="px-5 py-4 text-warm-grey">
                    {order.items.reduce((sum, i) => sum + i.qty, 0)}
                  </td>
                  <td className="px-5 py-4 text-espresso">{formatPriceINR(order.total)}</td>
                  <td className="px-5 py-4">
                    <span className="rounded-sm border border-border bg-soft/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-warm-grey">
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
            </DashboardTable>
          </div>
        </Container>
      </section>
    </>
  );
}

export default function AdminPage() {
  return (
    <AuthGate roles={["admin"]}>
      <AdminDashboard />
    </AuthGate>
  );
}
