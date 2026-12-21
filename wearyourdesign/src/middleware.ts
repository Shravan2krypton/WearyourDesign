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
 *
 * Consent rule:
 *   Any signed-in user who has not accepted the current Terms & Conditions
 *   and Privacy Policy is sent to /consent before any other page — including
 *   public storefront pages — so a new Google registration cannot be used
 *   without consent. API routes enforce the same rule inside requireUser /
 *   requireRole (see lib/api.ts); /api/consent itself stays reachable.
 */
export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;
  const role = session?.user?.role;

  // Auth.js endpoints and our API routes handle auth/consent in handlers.
  if (pathname.startsWith("/api/")) return NextResponse.next();

  const isAuthPage = pathname === "/login" || pathname === "/register";
  const isLegalPage = pathname === "/terms" || pathname === "/privacy";
  const isOtherPublic =
    pathname === "/access-denied" || pathname.startsWith("/invite");

  if (isAuthPage || isLegalPage || isOtherPublic) {
    // Signed-in users don't need the auth pages — send them onward (through
    // the consent gate if they haven't accepted yet).
    if (session?.user && isAuthPage) {
      const dest =
        session.user.consented === false ? "/consent" : "/";
      return NextResponse.redirect(new URL(dest, req.url));
    }
    return NextResponse.next();
  }

  if (!session?.user) {
    // Only account/staff areas require sign-in; the storefront stays public
    // for guests. Signed-in users below are handled by the consent gate.
    const isAdminArea = pathname.startsWith("/admin");
    const isEmployeeArea = pathname.startsWith("/employee");
    const isAccountArea =
      pathname.startsWith("/checkout") ||
      pathname.startsWith("/orders") ||
      pathname.startsWith("/profile") ||
      pathname.startsWith("/account") ||
      pathname === "/consent";
    if (!(isAdminArea || isEmployeeArea || isAccountArea)) {
      return NextResponse.next();
    }
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (session.user.status === "deactivated") {
    return NextResponse.redirect(new URL("/access-denied?reason=deactivated", req.url));
  }

  // Consent gate — applies to every signed-in page except /consent itself.
  if (pathname === "/consent") {
    if (session.user.consented === true) {
      const next = req.nextUrl.searchParams.get("next");
      const dest = next && next.startsWith("/") ? next : "/";
      return NextResponse.redirect(new URL(dest, req.url));
    }
    return NextResponse.next();
  }
  if (session.user.consented === false) {
    const consentUrl = new URL("/consent", req.url);
    consentUrl.searchParams.set("next", pathname + req.nextUrl.search);
    return NextResponse.redirect(consentUrl);
  }

  const isAdminArea = pathname.startsWith("/admin");
  const isEmployeeArea = pathname.startsWith("/employee");

  if (isAdminArea && role !== "admin") {
    return NextResponse.redirect(new URL("/access-denied", req.url));
  }
  if (isEmployeeArea && role !== "employee" && role !== "admin") {
    return NextResponse.redirect(new URL("/access-denied", req.url));
  }

  return NextResponse.next();
});

export const config = {
  // Run on every page route; api/, _next assets, and static files are skipped.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|icon.svg|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map|txt|xml|json)$).*)"],
};
