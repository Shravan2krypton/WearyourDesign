"use client";

import { signOut, useSession } from "next-auth/react";
import { useCallback } from "react";

import type { User, UserRole } from "@/types";

/**
 * Client-side auth facade over Auth.js sessions. Keeps the `useAuth()` API
 * stable for AuthGate, SiteHeader, Profile, and Checkout while the real
 * session lives in httpOnly cookies backed by Neon PostgreSQL.
 */
export interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AuthContextValue {
  user: User | null;
  hydrated: boolean;
  logout: () => void;
  hasRole: (...roles: UserRole[]) => boolean;
}

function toUser(sessionUser: {
  id?: string | null;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
}): User | null {
  if (!sessionUser?.id || !sessionUser.email) return null;
  return {
    id: sessionUser.id,
    name: sessionUser.name ?? sessionUser.email,
    email: sessionUser.email,
    role: (["customer", "employee", "admin"] as const).includes(
      sessionUser.role as UserRole,
    )
      ? (sessionUser.role as UserRole)
      : "customer",
    image: sessionUser.image ?? undefined,
  };
}

export function useAuth(): AuthContextValue {
  const { data: session, status } = useSession();

  const user = session?.user ? toUser(session.user) : null;
  const hydrated = status !== "loading";

  const logout = useCallback(() => {
    void signOut({ callbackUrl: "/" });
  }, []);

  const hasRole = useCallback(
    (...roles: UserRole[]) => Boolean(user && roles.includes(user.role)),
    [user],
  );

  return { user, hydrated, logout, hasRole };
}
