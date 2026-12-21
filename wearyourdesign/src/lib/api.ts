import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import type { UserRole } from "@/types";

export function jsonError(message: string, status: number) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

export interface ApiUser {
  id: string;
  name?: string | null;
  email?: string | null;
  role: UserRole;
  status: "active" | "deactivated";
}

/** Returns the authenticated user (any status) or null when signed out. */
export async function getApiUser(): Promise<ApiUser | null> {
  const session = await auth();
  const u = session?.user;
  if (!u?.id) return null;
  const role = u.role === "employee" || u.role === "admin" ? u.role : "customer";
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role,
    status: u.status === "deactivated" ? "deactivated" : "active",
  };
}

export async function requireUser(): Promise<ApiUser | NextResponse> {
  const user = await getApiUser();
  if (!user) return jsonError("Authentication required", 401);
  if (user.status === "deactivated") {
    return jsonError("Account deactivated", 403);
  }
  return user;
}

export async function requireRole(...roles: UserRole[]): Promise<ApiUser | NextResponse> {
  const user = await getApiUser();
  if (!user) return jsonError("Authentication required", 401);
  if (!roles.includes(user.role)) return jsonError("Forbidden", 403);
  return user;
}
