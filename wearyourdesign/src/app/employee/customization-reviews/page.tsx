import type { Metadata } from "next";

import { AuthGate } from "@/components/auth/auth-gate";
import { ReviewQueue } from "@/components/dashboards/review-queue";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/shared/reveal";
import { employeeQueue } from "@/data/orders";

export const metadata: Metadata = {
  title: "Customization Reviews",
  description: "Design Studio submissions awaiting manufacturing feasibility review.",
};

export default function CustomizationReviewsPage() {
  return (
    <AuthGate roles={["employee"]}>
      <section className="border-b border-border bg-surface">
        <Container className="py-12 sm:py-16">
          <Reveal>
            <SectionHeading
              eyebrow="Internal · Employee"
              title={
                <>
                  Customization <span className="italic text-sand">reviews</span>
                </>
              }
              description="Design Studio submissions waiting for manufacturing review. Advance a submission to move it through the workflow — changes are preview-only until the backend ships."
            />
          </Reveal>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container>
          <ReviewQueue initialRows={employeeQueue} />
        </Container>
      </section>
    </AuthGate>
  );
}
