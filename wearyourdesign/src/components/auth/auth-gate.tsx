"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { useAuth } from "@/features/auth/auth-context";
import type { UserRole } from "@/types";

interface AuthGateProps {
  /** Allowed roles. Omit to allow any signed-in user. */
  roles?: UserRole[];
  children: ReactNode;
  /** Rendered while auth state hydrates or access is denied. */
  fallback?: ReactNode;
}

/**
 * Frontend route protection for Phase 1. Redirects signed-out users to
 * /login (preserving the target in ?next=) and shows an access notice for
 * wrong roles. Swap for real session checks in Phase 2.
 */
export function AuthGate({ roles, children, fallback }: AuthGateProps) {
  const { user, hydrated, hasRole } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const allowed = !roles || roles.length === 0 || hasRole(...roles);

  useEffect(() => {
    if (hydrated && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [hydrated, user, router, pathname]);

  if (!hydrated || !user || !allowed) {
    return (
      fallback ?? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <p className="text-sm text-warm-grey">
            {user ? "You don&apos;t have access to this area." : "Redirecting to sign in…"}
          </p>
        </div>
      )
    );
  }

  return <>{children}</>;
}
