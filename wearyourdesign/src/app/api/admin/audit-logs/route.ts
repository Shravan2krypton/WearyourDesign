import { desc, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { auditLogs, users } from "@/lib/db/schema";
import { requireRole } from "@/lib/api";

/** GET /api/admin/audit-logs?page= — privileged-action history. */
export async function GET(request: Request) {
  const admin = await requireRole("admin");
  if (admin instanceof NextResponse) return admin;

  const page = Math.max(1, Math.floor(Number(new URL(request.url).searchParams.get("page")) || 1));
  const pageSize = 25;

  const rows = await db
    .select({
      id: auditLogs.id,
      action: auditLogs.action,
      metadata: auditLogs.metadata,
      createdAt: auditLogs.createdAt,
      actorId: users.id,
      actorName: users.name,
      actorEmail: users.email,
    })
    .from(auditLogs)
    .leftJoin(users, eq(users.id, auditLogs.actorUserId))
    .orderBy(desc(auditLogs.createdAt))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(auditLogs);

  return NextResponse.json({ ok: true, logs: rows, page, pageSize, total: count });
}
