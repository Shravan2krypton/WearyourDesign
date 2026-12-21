import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { orderItems, orders, products } from "@/lib/db/schema";
import { inArray } from "drizzle-orm";
import { jsonError, requireUser, type ApiUser } from "@/lib/api";
import type { Address, Order, OrderItem, OrderStatus } from "@/types";

const FREE_SHIPPING_THRESHOLD = 2499;
const FLAT_SHIPPING = 150;
const MAX_QTY = 20;

interface IncomingItem {
  productId?: string;
  qty?: number;
  size?: string;
  colorHex?: string;
  colorLabel?: string;
  designId?: string;
  designTitle?: string;
  customDesignId?: string;
  customizationFee?: number;
}

function isAddress(value: unknown): value is Address {
  if (typeof value !== "object" || value === null) return false;
  const a = value as Record<string, unknown>;
  return (
    typeof a.line1 === "string" &&
    typeof a.city === "string" &&
    typeof a.state === "string" &&
    typeof a.pincode === "string" &&
    /^\d{6}$/.test(a.pincode)
  );
}

function rowToOrder(order: typeof orders.$inferSelect, items: (typeof orderItems.$inferSelect)[]): Order {
  return {
    id: order.id,
    number: order.number,
    placedAt: order.createdAt.toISOString(),
    status: order.status as OrderStatus,
    total: order.total,
    address: order.address as Address,
    items: items.map((i) => ({
      productId: i.productId,
      name: i.name,
      unitPrice: i.unitPrice,
      qty: i.qty,
      designId: i.designId ?? undefined,
      designTitle: i.designTitle ?? undefined,
    })),
  };
}

export async function GET(request: Request) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;

  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope");
  const staff = user.role === "admin" || user.role === "employee";

  const rows =
    scope === "all" && staff
      ? await db.select().from(orders).orderBy(desc(orders.createdAt))
      : await db
          .select()
          .from(orders)
          .where(eq(orders.userId, user.id))
          .orderBy(desc(orders.createdAt));

  const result: Order[] = [];
  for (const order of rows) {
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
    result.push(rowToOrder(order, items));
  }
  return NextResponse.json({ ok: true, orders: result });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;

  let body: { items?: IncomingItem[]; address?: unknown };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid request body", 400);
  }

  const incoming = Array.isArray(body.items) ? body.items : []
  if (incoming.length === 0) return jsonError("Cart is empty", 400);
  if (incoming.length > 50) return jsonError("Too many items", 400);
  if (!isAddress(body.address)) return jsonError("Valid shipping address required", 400);

  // Server-side price calculation — client prices are never trusted.
  const productIds = [...new Set(incoming.map((i) => i.productId).filter(Boolean))] as string[];
  const rows = await db.select().from(products).where(inArray(products.id, productIds));
  const byId = new Map(rows.map((r) => [r.id, r]));

  // Aggregate requested quantities per product for stock validation.
  const requested = new Map<string, number>();
  for (const line of incoming) {
    if (!line.productId) continue;
    const qty = Math.floor(Number(line.qty));
    if (Number.isFinite(qty) && qty > 0) {
      requested.set(line.productId, (requested.get(line.productId) ?? 0) + qty);
    }
  }
  for (const [pid, qty] of requested) {
    const product = byId.get(pid);
    if (product && product.stockQuantity != null && qty > product.stockQuantity) {
      return jsonError(`Insufficient stock for ${product.name} (only ${product.stockQuantity} left)`, 409);
    }
  }

  const orderLines: { item: OrderItem; snapshot: Record<string, unknown> }[] = [];
  let subtotal = 0;

  for (const line of incoming) {
    const product = line.productId ? byId.get(line.productId) : undefined;
    if (!product || !product.isActive) return jsonError(`Unknown product: ${line.productId}`, 400);
    const qty = Math.floor(Number(line.qty));
    if (!Number.isFinite(qty) || qty < 1 || qty > MAX_QTY) {
      return jsonError(`Invalid quantity for ${product.name}`, 400);
    }
    const fee = Math.max(0, Math.min(10000, Math.floor(Number(line.customizationFee) || 0)));
    const unitPrice = product.price + fee;
    subtotal += unitPrice * qty;
    const name = line.designTitle
      ? `${line.designTitle} — ${product.name}`
      : product.name;
    orderLines.push({
      item: {
        productId: product.id,
        name,
        unitPrice,
        qty,
        designId: line.customDesignId ?? line.designId,
        designTitle: line.designTitle,
      },
      snapshot: {
        slug: product.slug,
        size: line.size ?? null,
        colorHex: line.colorHex ?? null,
        colorLabel: line.colorLabel ?? null,
        customizationFee: fee,
        designPreview: typeof (line as IncomingItem & { designPreview?: string }).designPreview === "string"
          ? ((line as IncomingItem & { designPreview?: string }).designPreview ?? "").slice(0, 2_000_000)
          : null,
      },
    });
  }

  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING;
  const total = subtotal + shipping;
  const orderId = crypto.randomUUID();
  const number = `WYD-${Date.now().toString(36).toUpperCase()}`;

  const created = await db.transaction(async (tx) => {
    const [order] = await tx
      .insert(orders)
      .values({
        id: orderId,
        number,
        userId: (user as ApiUser).id,
        status: "placed",
        total,
        address: body.address,
      })
      .returning();

    await tx.insert(orderItems).values(
      orderLines.map(({ item, snapshot }) => ({
        orderId,
        productId: item.productId,
        name: item.name,
        unitPrice: item.unitPrice,
        qty: item.qty,
        designId: item.designId ?? null,
        designTitle: item.designTitle ?? null,
        snapshot,
      })),
    );

    // Decrement stock for tracked products.
    for (const [pid, qty] of requested) {
      const product = byId.get(pid);
      if (product?.stockQuantity != null) {
        await tx
          .update(products)
          .set({ stockQuantity: product.stockQuantity - qty })
          .where(eq(products.id, pid));
      }
    }

    const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, orderId));
    return { order, items };
  });

  return NextResponse.json(
    { ok: true, order: rowToOrder(created.order, created.items) },
    { status: 201 },
  );
}
