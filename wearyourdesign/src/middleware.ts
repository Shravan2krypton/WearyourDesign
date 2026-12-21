import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";

// Node runtime: Auth.js + jose need Node APIs (CompressionStream) that the
// Edge runtime lacks, and the Neon HTTP driver is fully compatible.
export const runtime = "nodejs";

/**
 * Server-side route protection — the real enforcement layer. AuthGate in the
 * UI is only a UX convenience; these checks run before any page renders.
 *
 * Role rules:
 *   /admin/*     → admin only
 *   /employee/*  → employee or admin
 *   account areas → any authenticated user
 */
export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;
  const role = session?.user?.role;

  const isAdminArea = pathname.startsWith("/admin");
  const isEmployeeArea = pathname.startsWith("/employee");
  const isAccountArea =
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/orders") ||
    pathname.startsWith("/profile") ||
    pathname.startsWith("/account");

  const protectedArea = isAdminArea || isEmployeeArea || isAccountArea;
  if (!protectedArea) return NextResponse.next();

  if (!session?.user) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (session.user.status === "deactivated") {
    return NextResponse.redirect(new URL("/access-denied?reason=deactivated", req.url));
  }

  if (isAdminArea && role !== "admin") {
    return NextResponse.redirect(new URL("/access-denied", req.url));
  }
  if (isEmployeeArea && role !== "employee" && role !== "admin") {
    return NextResponse.redirect(new URL("/access-denied", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/admin/:path*",
    "/employee/:path*",
    "/checkout",
    "/orders/:path*",
    "/profile",
    "/account",
  ],
};
