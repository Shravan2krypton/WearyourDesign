import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ClipboardCheck, PackageSearch, Shirt } from "lucide-react";

import { AuthGate } from "@/components/auth/auth-gate";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/shared/reveal";
import { employeeQueue } from "@/data/orders";

export const metadata: Metadata = {
  title: "Employee Dashboard",
  description: "Manufacturing feasibility review queue for WYD staff.",
};

const pendingCount = employeeQueue.filter((row) => row.status === "submitted").length;

function EmployeeOverview() {
  const links = [
    {
      href: "/employee/customization-reviews",
      icon: ClipboardCheck,
      title: "Customization reviews",
      description: `${pendingCount} submission${pendingCount === 1 ? "" : "s"} awaiting feasibility review.`,
    },
    {
      href: "/employee/orders",
      icon: PackageSearch,
      title: "Order processing",
      description: "Track placed and sample orders through fulfilment.",
    },
    {
      href: "/design-studio",
      icon: Shirt,
      title: "Design Studio",
      description: "Open the editor to test templates and artwork.",
    },
  ];

  return (
    <>
      <section className="border-b border-border bg-surface">
        <Container className="py-12 sm:py-16">
          <Reveal>
            <SectionHeading
              eyebrow="Internal · Employee"
              title={
                <>
                  Employee <span className="italic text-sand">workspace</span>
                </>
              }
              description="Manufacturing feasibility review and order fulfilment for WearYourDesign staff."
            />
          </Reveal>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container>
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="group flex h-full flex-col rounded-md border border-border bg-surface p-6 transition-colors hover:border-sand/50"
                >
                  <link.icon className="h-6 w-6 text-sand" aria-hidden="true" />
                  <h2 className="mt-4 font-serif text-2xl font-medium text-espresso">{link.title}</h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-warm-grey">{link.description}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-espresso">
                    Open
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}

export default function EmployeePage() {
  return (
    <AuthGate roles={["employee"]}>
      <EmployeeOverview />
    </AuthGate>
  );
}
