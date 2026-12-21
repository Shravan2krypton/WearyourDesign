import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { employeeProfiles } from "@/lib/db/schema";
import { jsonError, requireRole } from "@/lib/api";

/** GET /api/employee/profile — the signed-in employee's staff record. */
export async function GET() {
  const user = await requireRole("employee", "admin");
  if (user instanceof NextResponse) return user;

  const [profile] = await db
    .select()
    .from(employeeProfiles)
    .where(eq(employeeProfiles.userId, user.id))
    .limit(1);

  if (!profile) {
    return jsonError("No employee profile found for this account", 404);
  }
  return NextResponse.json({ ok: true, employee: profile });
}
