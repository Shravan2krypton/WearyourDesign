import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";

import { AuthGate } from "@/components/auth/auth-gate";
import { DashboardTable } from "@/components/dashboards/dashboard-table";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/shared/reveal";
import { db } from "@/lib/db";
import { auditLogs, users } from "@/lib/db/schema";

export const metadata: Metadata = {
  title: "Audit Log · Admin",
  description: "Privileged action history for WYD administrators.",
};

export const dynamic = "force-dynamic";

async function AuditTable() {
  const rows = await db
    .select({
      id: auditLogs.id,
      action: auditLogs.action,
      metadata: auditLogs.metadata,
      createdAt: auditLogs.createdAt,
      actorName: users.name,
      actorEmail: users.email,
    })
    .from(auditLogs)
    .leftJoin(users, eq(users.id, auditLogs.actorUserId))
    .orderBy(desc(auditLogs.createdAt))
    .limit(100);

  return (
    <DashboardTable caption="Audit log" head={["When", "Actor", "Action", "Details"]}>
      {rows.length === 0 ? (
        <tr>
          <td colSpan={4} className="px-5 py-8 text-center text-warm-grey">
            No privileged actions recorded yet.
          </td>
        </tr>
      ) : (
        rows.map((row) => (
          <tr key={row.id} className="hover:bg-soft/30">
            <td className="px-5 py-4 text-warm-grey">
              {row.createdAt
                ? new Date(row.createdAt).toLocaleString("en-IN", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "—"}
            </td>
            <td className="px-5 py-4">
              <p className="font-medium text-espresso">{row.actorName ?? "—"}</p>
              <p className="text-xs text-warm-grey">{row.actorEmail}</p>
            </td>
            <td className="px-5 py-4">
              <code className="rounded bg-soft px-1.5 py-0.5 text-xs text-espresso">{row.action}</code>
            </td>
            <td className="max-w-md truncate px-5 py-4 text-xs text-warm-grey">
              {row.metadata ? JSON.stringify(row.metadata) : "—"}
            </td>
          </tr>
        ))
      )}
    </DashboardTable>
  );
}

export default function AdminAuditLogsPage() {
  return (
    <AuthGate roles={["admin"]}>
      <section className="border-b border-border bg-surface">
        <Container className="py-12 sm:py-16">
          <Reveal>
            <SectionHeading
              eyebrow="Internal · Admin"
              title={
                <>
                  Audit <span className="italic text-sand">log</span>
                </>
              }
              description="Role changes, account status changes, invitations and profile updates — most recent 100 entries."
            />
          </Reveal>
        </Container>
      </section>
      <section className="py-12 sm:py-16">
        <Container>
          <AuditTable />
        </Container>
      </section>
    </AuthGate>
  );
}
