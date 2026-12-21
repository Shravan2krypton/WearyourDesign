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
  /** Whether the user accepted the current Terms/Privacy versions. */
  consented: boolean;
}

/** Returns the authenticated user (any status/consent) or null when signed out. */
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
    consented: u.consented === true,
  };
}

/**
 * Authenticated + active account, regardless of legal consent. Use for the
 * endpoints that must work before consent is recorded (/api/consent,
 * invitation acceptance).
 */
export async function requireActiveUser(): Promise<ApiUser | NextResponse> {
  const user = await getApiUser();
  if (!user) return jsonError("Authentication required", 401);
  if (user.status === "deactivated") {
    return jsonError("Account deactivated", 403);
  }
  return user;
}

function consentRequired(): NextResponse {
  return jsonError(
    "Please accept the Terms & Conditions and Privacy Policy to continue",
    403,
  );
}

export async function requireUser(): Promise<ApiUser | NextResponse> {
  const user = await requireActiveUser();
  if (user instanceof NextResponse) return user;
  if (!user.consented) return consentRequired();
  return user;
}

export async function requireRole(...roles: UserRole[]): Promise<ApiUser | NextResponse> {
  const user = await requireActiveUser();
  if (user instanceof NextResponse) return user;
  if (!roles.includes(user.role)) return jsonError("Forbidden", 403);
  if (!user.consented) return consentRequired();
  return user;
}
