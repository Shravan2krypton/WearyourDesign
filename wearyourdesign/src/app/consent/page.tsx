import type { Metadata } from "next";

import { ConsentForm } from "@/components/auth/consent-form";

export const metadata: Metadata = {
  title: "Review & Accept",
  description: "Review and accept the WearYourDesign Terms & Conditions and Privacy Policy.",
};

export default async function ConsentPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
  return <ConsentForm next={safeNext} />;
}
