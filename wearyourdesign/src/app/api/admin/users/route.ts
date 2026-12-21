import { and, desc, eq, gt, ilike, or, sql } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { employeeProfiles, invitations, users } from "@/lib/db/schema";
import { requireRole } from "@/lib/api";

const PAGE_SIZE = 20;

/** GET /api/admin/users?q=&role=&status=&page= — paginated user directory. */
export async function GET(request: Request) {
  const admin = await requireRole("admin");
  if (admin instanceof NextResponse) return admin;

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim().slice(0, 100);
  const role = searchParams.get("role");
  const status = searchParams.get("status");
  const page = Math.max(1, Math.floor(Number(searchParams.get("page")) || 1));

  const filters = [];
  if (q) {
    const pattern = `%${q.replace(/[%_]/g, "")}%`;
    filters.push(or(ilike(users.name, pattern), ilike(users.email, pattern)));
  }
  if (role === "customer" || role === "employee" || role === "admin") {
    filters.push(eq(users.role, role));
  }
  if (status === "active" || status === "deactivated") {
    filters.push(eq(users.status, status));
  }
  const where = filters.length ? and(...filters) : undefined;

  const [rows, [{ count }]] = await Promise.all([
    db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        status: users.status,
        phone: users.phone,
        createdAt: users.createdAt,
        employeeCode: employeeProfiles.employeeCode,
        department: employeeProfiles.department,
        employmentStatus: employeeProfiles.employmentStatus,
      })
      .from(users)
      .leftJoin(employeeProfiles, eq(employeeProfiles.userId, users.id))
      .where(where)
      .orderBy(desc(users.createdAt))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.select({ count: sql<number>`count(*)::int` }).from(users).where(where),
  ]);

  const pendingInvites = await db
    .select({
      id: invitations.id,
      email: invitations.email,
      role: invitations.role,
      department: invitations.department,
      expiresAt: invitations.expiresAt,
      createdAt: invitations.createdAt,
    })
    .from(invitations)
    .where(and(sql`${invitations.acceptedAt} is null`, gt(invitations.expiresAt, new Date())))
    .orderBy(desc(invitations.createdAt))
    .limit(50);

  return NextResponse.json({
    ok: true,
    users: rows,
    page,
    pageSize: PAGE_SIZE,
    total: count,
    pendingInvitations: pendingInvites,
  });
}
