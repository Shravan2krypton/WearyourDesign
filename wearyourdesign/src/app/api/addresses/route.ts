import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { addresses } from "@/lib/db/schema";
import { jsonError, requireUser } from "@/lib/api";
import type { Address } from "@/types";

const MAX_ADDRESSES = 10;

function parseAddress(body: unknown): Address | null {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;
  const line1 = typeof b.line1 === "string" ? b.line1.trim() : "";
  const city = typeof b.city === "string" ? b.city.trim() : "";
  const state = typeof b.state === "string" ? b.state.trim() : "";
  const pincode = typeof b.pincode === "string" ? b.pincode.trim() : "";
  if (!line1 || !city || !state || !/^\d{6}$/.test(pincode)) return null;
  return {
    id: typeof b.id === "string" && b.id ? b.id : crypto.randomUUID(),
    label: typeof b.label === "string" && b.label.trim() ? b.label.trim().slice(0, 40) : "Home",
    line1: line1.slice(0, 200),
    line2: typeof b.line2 === "string" && b.line2.trim() ? b.line2.trim().slice(0, 200) : undefined,
    city: city.slice(0, 80),
    state: state.slice(0, 80),
    pincode,
  };
}

function rowToAddress(row: typeof addresses.$inferSelect): Address {
  return {
    id: row.id,
    label: row.label,
    line1: row.line1,
    line2: row.line2 ?? undefined,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
    isDefault: row.isDefault,
  };
}

export async function GET() {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const rows = await db
    .select()
    .from(addresses)
    .where(eq(addresses.userId, user.id))
    .orderBy(desc(addresses.isDefault), desc(addresses.createdAt));
  return NextResponse.json({ ok: true, addresses: rows.map(rowToAddress) });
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
  const parsed = parseAddress(body);
  if (!parsed) return jsonError("Valid address required (line1, city, state, 6-digit pincode)", 400);

  const existing = await db
    .select({ id: addresses.id })
    .from(addresses)
    .where(eq(addresses.userId, user.id));
  if (existing.length >= MAX_ADDRESSES) {
    return jsonError(`Maximum ${MAX_ADDRESSES} saved addresses`, 400);
  }

  const isDefault = existing.length === 0 || (body as { isDefault?: boolean }).isDefault === true;
  if (isDefault) {
    await db.update(addresses).set({ isDefault: false }).where(eq(addresses.userId, user.id));
  }

  await db.insert(addresses).values({
    id: parsed.id,
    userId: user.id,
    label: parsed.label,
    line1: parsed.line1,
    line2: parsed.line2 ?? null,
    city: parsed.city,
    state: parsed.state,
    pincode: parsed.pincode,
    isDefault,
  });

  const rows = await db.select().from(addresses).where(eq(addresses.id, parsed.id)).limit(1);
  return NextResponse.json({ ok: true, address: rowToAddress(rows[0]) }, { status: 201 });
}

export async function PATCH(request: Request) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid request body", 400);
  }
  const b = body as Record<string, unknown>;
  const id = typeof b.id === "string" ? b.id : "";
  if (!id) return jsonError("Missing address id", 400);

  const [existing] = await db
    .select()
    .from(addresses)
    .where(and(eq(addresses.id, id), eq(addresses.userId, user.id)))
    .limit(1);
  if (!existing) return jsonError("Address not found", 404);

  // setDefault-only action
  if (b.setDefault === true && Object.keys(b).every((k) => k === "id" || k === "setDefault")) {
    await db.update(addresses).set({ isDefault: false }).where(eq(addresses.userId, user.id));
    await db.update(addresses).set({ isDefault: true }).where(eq(addresses.id, id));
    return NextResponse.json({ ok: true });
  }

  const parsed = parseAddress({ ...existing, ...b, id: existing.id });
  if (!parsed) return jsonError("Valid address required (line1, city, state, 6-digit pincode)", 400);

  const makeDefault = b.isDefault === true;
  await db.transaction(async (tx) => {
    if (makeDefault) {
      await tx.update(addresses).set({ isDefault: false }).where(eq(addresses.userId, user.id));
    }
    await tx
      .update(addresses)
      .set({
        label: parsed.label,
        line1: parsed.line1,
        line2: parsed.line2 ?? null,
        city: parsed.city,
        state: parsed.state,
        pincode: parsed.pincode,
        isDefault: makeDefault ? true : existing.isDefault,
      })
      .where(eq(addresses.id, existing.id));
  });

  const [row] = await db.select().from(addresses).where(eq(addresses.id, existing.id)).limit(1);
  return NextResponse.json({ ok: true, address: rowToAddress(row) });
}

export async function DELETE(request: Request) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;

  const id = new URL(request.url).searchParams.get("id");
  if (!id) return jsonError("Missing address id", 400);
  await db
    .delete(addresses)
    .where(and(eq(addresses.id, id), eq(addresses.userId, user.id)));
  return NextResponse.json({ ok: true });
}
