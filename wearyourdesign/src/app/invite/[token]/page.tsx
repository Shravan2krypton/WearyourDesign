import type { Metadata } from "next";

import { InviteClient } from "./invite-client";

export const metadata: Metadata = {
  title: "Team invitation",
  description: "Accept your WearYourDesign team invitation.",
};

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <InviteClient token={token} />;
}
