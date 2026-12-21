import { DrizzleAdapter } from "@auth/drizzle-adapter";
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

/**
 * Auth.js (NextAuth v5) configuration — Google OAuth + Neon PostgreSQL via the
 * Drizzle adapter with database-backed sessions.
 *
 * Roles: `user.role` defaults to "customer" in the DB schema. Nothing in the
 * OAuth flow or public registration can set employee/admin — elevate roles
 * manually in the database only.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: DrizzleAdapter(db),
  session: { strategy: "database" },
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  ],
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    async session({ session, user }) {
      // `user` is the DB row for database sessions, but the Drizzle adapter
      // only exposes the standard columns — custom fields (role, status,
      // phone) must be re-read from the database on every session fetch so
      // role changes take effect without re-login.
      if (session.user) {
        session.user.id = user.id;
        const [row] = await db
          .select({
            role: users.role,
            status: users.status,
            phone: users.phone,
          })
          .from(users)
          .where(eq(users.id, user.id))
          .limit(1);
        const role = row?.role;
        session.user.role =
          role === "employee" || role === "admin" ? role : "customer";
        session.user.status = row?.status === "deactivated" ? "deactivated" : "active";
        session.user.phone = row?.phone ?? undefined;
      }
      return session;
    },
  },
  events: {
    // Safety net: strip any role a provider/profile might have tried to inject.
    async createUser({ user }) {
      if (user?.id) {
        await db
          .update(users)
          .set({ role: "customer" })
          .where(eq(users.id, user.id));
      }
    },
  },
});
