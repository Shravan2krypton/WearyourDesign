import type { Metadata } from "next";
import { desc } from "drizzle-orm";

import { AuthGate } from "@/components/auth/auth-gate";
import { DashboardTable } from "@/components/dashboards/dashboard-table";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/shared/reveal";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";

export const metadata: Metadata = {
  title: "Users · Admin",
  description: "Customer accounts overview for WYD administrators.",
};

export const dynamic = "force-dynamic";

async function UsersTable() {
  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
    })
    .from(users)
    .orderBy(desc(users.createdAt));

  return (
    <DashboardTable caption="Registered users" head={["Name", "Email", "Role", "Joined"]}>
      {rows.length === 0 ? (
        <tr>
          <td colSpan={4} className="px-5 py-8 text-center text-warm-grey">
            No users yet — accounts are created on first Google sign-in.
          </td>
        </tr>
      ) : (
        rows.map((user) => (
          <tr key={user.id} className="hover:bg-soft/30">
            <td className="px-5 py-4 font-medium text-espresso">{user.name ?? "—"}</td>
            <td className="px-5 py-4 text-warm-grey">{user.email}</td>
            <td className="px-5 py-4">
              <span className="rounded-sm border border-border bg-soft/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-warm-grey">
                {user.role}
              </span>
            </td>
            <td className="px-5 py-4 text-warm-grey">
              {user.createdAt
                ? new Date(user.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })
                : "—"}
            </td>
          </tr>
        ))
      )}
    </DashboardTable>
  );
}

export default function AdminUsersPage() {
  return (
    <AuthGate roles={["admin"]}>
      <section className="border-b border-border bg-surface">
        <Container className="py-12 sm:py-16">
          <Reveal>
            <SectionHeading
              eyebrow="Internal · Admin"
              title={
                <>
                  Customer <span className="italic text-sand">accounts</span>
                </>
              }
              description="All registered users. Roles are assigned in the database — Google sign-in always creates customers."
            />
          </Reveal>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container>
          <UsersTable />
          <p className="mt-4 text-xs text-warm-grey">
            To promote a user, update their <code className="rounded bg-soft px-1">role</code> column
            in Neon — there is intentionally no self-service role change.
          </p>
        </Container>
      </section>
    </AuthGate>
  );
}
