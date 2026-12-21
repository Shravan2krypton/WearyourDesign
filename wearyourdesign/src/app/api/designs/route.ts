import { and, desc, eq, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { designs } from "@/lib/db/schema";
import { jsonError, requireUser } from "@/lib/api";
import type { SavedCustomDesign } from "@/types/studio";

const MAX_DESIGNS = 50;
const MAX_PAYLOAD_BYTES = 8 * 1024 * 1024;

function isDesignPayload(value: unknown): value is SavedCustomDesign {
  if (typeof value !== "object" || value === null) return false;
  const d = value as Record<string, unknown>;
  return (
    typeof d.id === "string" &&
    typeof d.title === "string" &&
    typeof d.productId === "string" &&
    typeof d.viewData === "object"
  );
}

export async function GET() {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;

  const rows = await db
    .select()
    .from(designs)
    .where(eq(designs.userId, user.id))
    .orderBy(desc(designs.updatedAt))
    .limit(MAX_DESIGNS);

  return NextResponse.json({
    ok: true,
    designs: rows.map((r) => r.payload as SavedCustomDesign),
  });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid request body", 400);
  }
  if (!isDesignPayload(body)) return jsonError("Invalid design payload", 400);
  if (JSON.stringify(body).length > MAX_PAYLOAD_BYTES) {
    return jsonError("Design payload too large", 413);
  }

  const d = body;
  await db
    .insert(designs)
    .values({
      id: d.id,
      userId: user.id,
      title: d.title.slice(0, 200),
      productId: d.productId,
      productName: d.productName ?? null,
      totalPrice: Number.isFinite(d.totalPrice) ? Math.round(d.totalPrice) : null,
      payload: d,
      updatedAt: new Date(d.updatedAt ?? Date.now()),
    })
    .onConflictDoUpdate({
      target: designs.id,
      set: {
        title: d.title.slice(0, 200),
        productId: d.productId,
        productName: d.productName ?? null,
        totalPrice: Number.isFinite(d.totalPrice) ? Math.round(d.totalPrice) : null,
        payload: d,
        updatedAt: new Date(d.updatedAt ?? Date.now()),
      },
    });

  // Keep at most MAX_DESIGNS rows per user — drop oldest beyond the cap.
  const all = await db
    .select({ id: designs.id })
    .from(designs)
    .where(eq(designs.userId, user.id))
    .orderBy(desc(designs.updatedAt));
  const stale = all.slice(MAX_DESIGNS).map((r) => r.id);
  if (stale.length > 0) {
    await db.delete(designs).where(inArray(designs.id, stale));
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;

  const id = new URL(request.url).searchParams.get("id");
  if (!id) return jsonError("Missing design id", 400);

  // Only the owner can delete — the where clause scopes to userId.
  await db
    .delete(designs)
    .where(and(eq(designs.id, id), eq(designs.userId, user.id)));
  return NextResponse.json({ ok: true });
}
