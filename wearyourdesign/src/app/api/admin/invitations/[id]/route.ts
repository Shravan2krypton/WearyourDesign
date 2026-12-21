import { and, eq, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { invitations } from "@/lib/db/schema";
import { jsonError, requireRole } from "@/lib/api";
import { auditLog } from "@/lib/rbac";

interface Params {
  params: Promise<{ id: string }>;
}

/** DELETE /api/admin/invitations/[id] — revoke a pending invitation. */
export async function DELETE(_request: Request, { params }: Params) {
  const admin = await requireRole("admin");
  if (admin instanceof NextResponse) return admin;
  const { id } = await params;

  const [invitation] = await db
    .select()
    .from(invitations)
    .where(eq(invitations.id, id))
    .limit(1);
  if (!invitation) return jsonError("Invitation not found", 404);
  if (invitation.acceptedAt) return jsonError("Invitation already accepted", 409);

  await db
    .delete(invitations)
    .where(and(eq(invitations.id, id), isNull(invitations.acceptedAt)));

  await auditLog({
    actorUserId: admin.id,
    action: "admin.invitation.revoke",
    metadata: { invitationId: id, email: invitation.email },
  });

  return NextResponse.json({ ok: true });
}
