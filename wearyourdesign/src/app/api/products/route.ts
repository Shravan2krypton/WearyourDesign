import { NextResponse } from "next/server";

import { getProducts } from "@/lib/catalog";
import { jsonError } from "@/lib/api";

/** Public catalog feed for client components (search, etc.). */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") ?? undefined;
    const products = await getProducts(category);
    return NextResponse.json({ ok: true, products });
  } catch (err) {
    console.error("GET /api/products failed", err);
    return jsonError("Failed to load products", 500);
  }
}
