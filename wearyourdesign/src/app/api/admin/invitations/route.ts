import { and, desc, eq, gt, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { invitations, users } from "@/lib/db/schema";
import { jsonError, requireRole } from "@/lib/api";
import {
  auditLog,
  generateInvitationToken,
  invitationCreateSchema,
  INVITATION_TTL_MS,
  rateLimit,
} from "@/lib/rbac";

/** GET /api/admin/invitations — all invitations (pending + history). */
export async function GET() {
  const admin = await requireRole("admin");
  if (admin instanceof NextResponse) return admin;

  const rows = await db
    .select({
      id: invitations.id,
      email: invitations.email,
      role: invitations.role,
      department: invitations.department,
      designation: invitations.designation,
      expiresAt: invitations.expiresAt,
      acceptedAt: invitations.acceptedAt,
      createdAt: invitations.createdAt,
      invitedByName: users.name,
    })
    .from(invitations)
    .leftJoin(users, eq(users.id, invitations.invitedBy))
    .orderBy(desc(invitations.createdAt))
    .limit(100);

  return NextResponse.json({ ok: true, invitations: rows });
}

/** POST /api/admin/invitations — create a single-use staff invite. */
export async function POST(request: Request) {
  const admin = await requireRole("admin");
  if (admin instanceof NextResponse) return admin;

  if (!rateLimit(`invite:${admin.id}`, 10, 60_000)) {
    return jsonError("Too many invitations — try again later", 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid request body", 400);
  }
  const parsed = invitationCreateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid invitation", 400);
  }
  const data = parsed.data;
  const email = data.email.toLowerCase();

  // Cannot invite an email that already belongs to an account.
  const [existing] = await db
    .select({ id: users.id, role: users.role })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  if (existing) {
    return jsonError(
      existing.role === data.role
        ? `${email} already has a ${data.role} account`
        : `${email} already has an account — change their role directly instead`,
      409,
    );
  }

  // One live invitation per email.
  const [pending] = await db
    .select({ id: invitations.id })
    .from(invitations)
    .where(
      and(
        eq(invitations.email, email),
        isNull(invitations.acceptedAt),
        gt(invitations.expiresAt, new Date()),
      ),
    )
    .limit(1);
  if (pending) return jsonError("A pending invitation already exists for this email", 409);

  const { token, tokenHash } = generateInvitationToken();
  const expiresAt = new Date(Date.now() + INVITATION_TTL_MS);

  const [invitation] = await db
    .insert(invitations)
    .values({
      email,
      role: data.role,
      tokenHash,
      department: data.department ?? null,
      designation: data.designation ?? null,
      expiresAt,
      invitedBy: admin.id,
    })
    .returning({ id: invitations.id });

  await auditLog({
    actorUserId: admin.id,
    action: "admin.invitation.create",
    metadata: { invitationId: invitation.id, email, role: data.role },
  });

  // Email delivery is not wired yet — return the one-time link so the admin
  // can share it manually. Only the hash is persisted.
  const base = process.env.AUTH_URL ?? process.env.NEXTAUTH_URL ?? "";
  const inviteUrl = `${base}/invite/${token}`;

  return NextResponse.json(
    { ok: true, invitation: { id: invitation.id, email, role: data.role }, inviteUrl },
    { status: 201 },
  );
}
