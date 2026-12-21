import type { Metadata } from "next";
import { ShieldAlert } from "lucide-react";

import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Access denied",
  description: "You do not have permission to view this area.",
};

export default async function AccessDeniedPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const { reason } = await searchParams;
  const deactivated = reason === "deactivated";

  return (
    <section className="flex min-h-[60vh] items-center py-16">
      <Container className="text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-sand" aria-hidden="true" />
        <h1 className="mt-6 font-serif text-4xl font-medium text-espresso">
          {deactivated ? "Account deactivated" : "Access denied"}
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-warm-grey">
          {deactivated
            ? "This account has been deactivated. Contact the WearYourDesign team if you believe this is a mistake."
            : "Your account does not have permission to view this area. If you think this is a mistake, contact your administrator."}
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Button href="/">Back to shop</Button>
          <Button href="/profile" variant="outline">
            My account
          </Button>
        </div>
      </Container>
    </section>
  );
}
