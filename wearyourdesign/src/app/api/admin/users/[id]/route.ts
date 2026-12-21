import { eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { employeeProfiles, users } from "@/lib/db/schema";
import { jsonError, requireRole } from "@/lib/api";
import { adminUserPatchSchema, auditLog } from "@/lib/rbac";

interface Params {
  params: Promise<{ id: string }>;
}

/** PATCH /api/admin/users/[id] — role assignment and account status. */
export async function PATCH(request: Request, { params }: Params) {
  const admin = await requireRole("admin");
  if (admin instanceof NextResponse) return admin;
  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid request body", 400);
  }
  const parsed = adminUserPatchSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid update", 400);
  const { role, status } = parsed.data;

  const [target] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  if (!target) return jsonError("User not found", 404);

  // Never allow an admin to strip their own admin role — prevents lockout.
  if (id === admin.id && role !== undefined && role !== "admin") {
    return jsonError("You cannot change your own admin role", 400);
  }

  const losesAdmin =
    target.role === "admin" &&
    ((role !== undefined && role !== "admin") || status === "deactivated");

  if (losesAdmin) {
    // Last-active-admin protection: count other active admins.
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(users)
      .where(
        sql`${users.role} = 'admin' and ${users.status} = 'active' and ${users.id} <> ${id}`,
      );
    if (count === 0) {
      return jsonError("Cannot remove the last active administrator", 409);
    }
  }

  await db.transaction(async (tx) => {
    const updates: Partial<typeof users.$inferInsert> = {};
    if (role !== undefined) updates.role = role;
    if (status !== undefined) updates.status = status;
    if (Object.keys(updates).length) {
      await tx.update(users).set(updates).where(eq(users.id, id));
    }

    // Keep employee_profiles in sync with role/status transitions.
    if (role === "employee" || target.role === "employee") {
      const [profile] = await tx
        .select()
        .from(employeeProfiles)
        .where(eq(employeeProfiles.userId, id))
        .limit(1);
      if (role === "employee" && !profile) {
        await tx.insert(employeeProfiles).values({
          userId: id,
          employeeCode: `EMP-${id.slice(0, 8).toUpperCase()}`,
        });
      } else if (profile) {
        const empStatus =
          status === "deactivated" ? "inactive" : role === "employee" ? "active" : profile.employmentStatus;
        if (empStatus !== profile.employmentStatus) {
          await tx
            .update(employeeProfiles)
            .set({ employmentStatus: empStatus })
            .where(eq(employeeProfiles.id, profile.id));
        }
      }
    }
  });

  await auditLog({
    actorUserId: admin.id,
    action: "admin.user.update",
    targetUserId: id,
    metadata: { role, status, previousRole: target.role, previousStatus: target.status },
  });

  const [updated] = await db
    .select({ id: users.id, role: users.role, status: users.status })
    .from(users)
    .where(eq(users.id, id))
    .limit(1);
  return NextResponse.json({ ok: true, user: updated });
}
