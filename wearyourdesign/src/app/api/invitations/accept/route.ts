import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { employeeProfiles, invitations, users } from "@/lib/db/schema";
import { jsonError, requireActiveUser } from "@/lib/api";
import {
  auditLog,
  hashToken,
  invitationAcceptSchema,
  rateLimit,
} from "@/lib/rbac";

/**
 * POST /api/invitations/accept — redeem a staff invitation.
 * The authenticated Google account's email must match the invited email.
 */
export async function POST(request: Request) {
  // Pre-consent auth: invited employees must be able to redeem an invite
  // before they have any consent record.
  const user = await requireActiveUser();
  if (user instanceof NextResponse) return user;

  if (!rateLimit(`accept:${user.id}`, 10, 60_000)) {
    return jsonError("Too many attempts — try again later", 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid request body", 400);
  }
  const parsed = invitationAcceptSchema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid invitation token", 400);

  const tokenHash = hashToken(parsed.data.token);
  const [invitation] = await db
    .select()
    .from(invitations)
    .where(eq(invitations.tokenHash, tokenHash))
    .limit(1);

  if (!invitation) return jsonError("Invalid invitation", 404);
  if (invitation.acceptedAt) return jsonError("Invitation already used", 410);
  if (invitation.expiresAt.getTime() < Date.now()) {
    return jsonError("Invitation expired — ask an admin to resend", 410);
  }
  if (!user.email || user.email.toLowerCase() !== invitation.email.toLowerCase()) {
    return jsonError(
      `This invitation was sent to ${invitation.email}. Sign in with that Google account.`,
      403,
    );
  }

  const role = invitation.role === "admin" ? "admin" : "employee";

  await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({ role, status: "active" })
      .where(eq(users.id, user.id));

    if (role === "employee") {
      const [profile] = await tx
        .select()
        .from(employeeProfiles)
        .where(eq(employeeProfiles.userId, user.id))
        .limit(1);
      if (!profile) {
        await tx.insert(employeeProfiles).values({
          userId: user.id,
          employeeCode: `EMP-${user.id.slice(0, 8).toUpperCase()}`,
          department: invitation.department ?? "Operations",
          designation: invitation.designation ?? null,
          employmentStatus: "active",
        });
      } else {
        await tx
          .update(employeeProfiles)
          .set({
            department: invitation.department ?? profile.department,
            designation: invitation.designation ?? profile.designation,
            employmentStatus: "active",
          })
          .where(eq(employeeProfiles.id, profile.id));
      }
    }

    await tx
      .update(invitations)
      .set({ acceptedAt: new Date() })
      .where(eq(invitations.id, invitation.id));
  });

  await auditLog({
    actorUserId: user.id,
    action: "invitation.accept",
    targetUserId: user.id,
    metadata: { invitationId: invitation.id, role },
  });

  return NextResponse.json({ ok: true, role });
}
