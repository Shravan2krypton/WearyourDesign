"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Copy, MailPlus, Search, Trash2 } from "lucide-react";

import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { DashboardTable } from "@/components/dashboards/dashboard-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { Reveal } from "@/components/shared/reveal";
import { cn } from "@/lib/utils";

interface AdminUserRow {
  id: string;
  name: string | null;
  email: string | null;
  role: string;
  status: string;
  phone: string | null;
  createdAt: string;
  employeeCode: string | null;
  department: string | null;
  employmentStatus: string | null;
}

interface InvitationRow {
  id: string;
  email: string;
  role: string;
  department: string | null;
  designation: string | null;
  expiresAt: string;
  acceptedAt: string | null;
  createdAt: string;
  invitedByName: string | null;
}

interface UsersResponse {
  users: AdminUserRow[];
  page: number;
  pageSize: number;
  total: number;
  pendingInvitations: InvitationRow[];
}

const ROLES = ["customer", "employee", "admin"] as const;

function fmtDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function AdminUsersClient() {
  const { showToast } = useToast();
  const [data, setData] = useState<UsersResponse | null>(null);
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"employee" | "admin">("employee");
  const [inviteDept, setInviteDept] = useState("");
  const [inviteDesignation, setInviteDesignation] = useState("");
  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const params = new URLSearchParams({ page: String(page) });
    if (q.trim()) params.set("q", q.trim());
    if (role) params.set("role", role);
    if (status) params.set("status", status);
    const res = await fetch(`/api/admin/users?${params}`);
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(json.error ?? "Could not load users", "info");
      return;
    }
    setData(json as UsersResponse);
  }, [page, q, role, status, showToast]);

  useEffect(() => {
    const t = setTimeout(load, q ? 300 : 0);
    return () => clearTimeout(t);
  }, [load, q]);

  const updateUser = async (id: string, patch: { role?: string; status?: string }) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Update failed");
      showToast("User updated");
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed", "info");
    } finally {
      setBusyId(null);
    }
  };

  const createInvite = async () => {
    try {
      const res = await fetch("/api/admin/invitations", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: inviteEmail.trim(),
          role: inviteRole,
          department: inviteDept.trim() || undefined,
          designation: inviteDesignation.trim() || undefined,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Could not create invitation");
      setInviteLink(json.inviteUrl ?? null);
      showToast("Invitation created — share the link below");
      setInviteEmail("");
      setInviteDept("");
      setInviteDesignation("");
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not create invitation", "info");
    }
  };

  const revokeInvite = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/invitations/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      showToast("Invitation revoked", "info");
      await load();
    } catch {
      showToast("Could not revoke invitation", "info");
    }
  };

  const copyLink = async () => {
    if (!inviteLink) return;
    try {
      await navigator.clipboard.writeText(inviteLink);
      showToast("Invite link copied");
    } catch {
      showToast("Copy failed — select the link manually", "info");
    }
  };

  const users = data?.users ?? [];
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <>
      <section className="border-b border-border bg-surface">
        <Container className="py-12 sm:py-16">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHeading
                eyebrow="Internal · Admin"
                title={
                  <>
                    Customer <span className="italic text-sand">accounts</span>
                  </>
                }
                description="All registered users. Staff accounts are activated through single-use invitations — Google sign-in never grants elevated roles."
              />
              <Button size="sm" onClick={() => setInviteOpen(true)}>
                <MailPlus className="h-4 w-4" aria-hidden="true" />
                Invite staff
              </Button>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container className="space-y-6">
          {/* Filters */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-warm-grey" aria-hidden="true" />
              <input
                type="search"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
                placeholder="Search name or email…"
                className="h-10 w-full rounded-sm border border-border bg-surface pl-9 pr-3 text-sm text-espresso placeholder:text-warm-grey/60 focus:border-sand focus:outline-none"
              />
            </div>
            <select
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by role"
              className="h-10 rounded-sm border border-border bg-surface px-3 text-sm text-espresso"
            >
              <option value="">All roles</option>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r[0].toUpperCase() + r.slice(1)}
                </option>
              ))}
            </select>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by status"
              className="h-10 rounded-sm border border-border bg-surface px-3 text-sm text-espresso"
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="deactivated">Deactivated</option>
            </select>
          </div>

          <DashboardTable
            caption="Registered users"
            head={["Name", "Email", "Role", "Status", "Joined", "Actions"]}
          >
            {users.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-warm-grey">
                  No users match these filters.
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="hover:bg-soft/30">
                  <td className="px-5 py-4">
                    <p className="font-medium text-espresso">{u.name ?? "—"}</p>
                    {u.employeeCode ? (
                      <p className="text-xs text-warm-grey">
                        {u.employeeCode} · {u.department}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-5 py-4 text-warm-grey">{u.email}</td>
                  <td className="px-5 py-4">
                    <select
                      value={u.role}
                      disabled={busyId === u.id}
                      onChange={(e) => updateUser(u.id, { role: e.target.value })}
                      aria-label={`Role for ${u.email}`}
                      className="rounded-sm border border-border bg-surface px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-espresso"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={cn(
                        "rounded-sm border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]",
                        u.status === "active"
                          ? "border-emerald-700/30 bg-emerald-700/10 text-emerald-800"
                          : "border-red-700/30 bg-red-700/10 text-red-800",
                      )}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-warm-grey">{fmtDate(u.createdAt)}</td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() =>
                        updateUser(u.id, {
                          status: u.status === "active" ? "deactivated" : "active",
                        })
                      }
                      className="text-xs font-medium text-warm-grey underline-offset-4 transition-colors hover:text-espresso hover:underline disabled:opacity-50"
                    >
                      {u.status === "active" ? "Deactivate" : "Reactivate"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </DashboardTable>

          {/* Pagination */}
          <div className="flex items-center justify-between text-sm text-warm-grey">
            <span>
              {data ? `${data.total} user${data.total === 1 ? "" : "s"} · page ${page} of ${totalPages}` : "Loading…"}
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Prev
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>

          {/* Pending invitations */}
          {(data?.pendingInvitations.length ?? 0) > 0 ? (
            <div>
              <h2 className="mb-4 font-serif text-2xl font-medium text-espresso">
                Pending <span className="italic text-sand">invitations</span>
              </h2>
              <DashboardTable caption="Pending staff invitations" head={["Email", "Role", "Department", "Expires", ""]}>
                {data!.pendingInvitations.map((inv) => (
                  <tr key={inv.id} className="hover:bg-soft/30">
                    <td className="px-5 py-4 font-medium text-espresso">{inv.email}</td>
                    <td className="px-5 py-4">
                      <span className="rounded-sm border border-border bg-soft/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-warm-grey">
                        {inv.role}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-warm-grey">{inv.department ?? "—"}</td>
                    <td className="px-5 py-4 text-warm-grey">{fmtDate(inv.expiresAt)}</td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => revokeInvite(inv.id)}
                        aria-label={`Revoke invitation for ${inv.email}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-warm-grey transition-colors hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Revoke
                      </button>
                    </td>
                  </tr>
                ))}
              </DashboardTable>
            </div>
          ) : null}
        </Container>
      </section>

      {/* Invite modal */}
      <Modal
        open={inviteOpen}
        onClose={() => {
          setInviteOpen(false);
          setInviteLink(null);
        }}
        title="Invite staff member"
        description="They'll sign in with Google using the invited email — staff roles are never self-assigned."
      >
        {inviteLink ? (
          <div className="space-y-4">
            <p className="text-sm text-warm-grey">
              Share this single-use link with the invitee. It expires in 7 days.
            </p>
            <div className="flex items-center gap-2 rounded-sm border border-border bg-soft/40 p-3">
              <code className="flex-1 break-all text-xs text-espresso">{inviteLink}</code>
              <button
                type="button"
                onClick={copyLink}
                aria-label="Copy invite link"
                className="rounded-sm p-1.5 text-warm-grey transition-colors hover:text-espresso"
              >
                <Copy className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <Button size="sm" onClick={() => { setInviteOpen(false); setInviteLink(null); }}>
              Done
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <Input
              label="Email"
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="name@company.com"
            />
            <div>
              <span className="text-xs font-medium uppercase tracking-[0.12em] text-warm-grey">Role</span>
              <div className="mt-2 flex gap-2">
                {(["employee", "admin"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setInviteRole(r)}
                    aria-pressed={inviteRole === r}
                    className={cn(
                      "rounded-sm border px-4 py-2 text-sm capitalize transition-colors",
                      inviteRole === r
                        ? "border-espresso bg-soft/60 text-espresso"
                        : "border-border text-warm-grey hover:border-espresso/40",
                    )}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <Input label="Department" value={inviteDept} onChange={(e) => setInviteDept(e.target.value)} placeholder="Operations" />
            <Input label="Designation" value={inviteDesignation} onChange={(e) => setInviteDesignation(e.target.value)} placeholder="Optional" />
            <div className="flex gap-2 pt-2">
              <Button size="sm" onClick={createInvite} disabled={!inviteEmail.includes("@")}>
                Create invitation
              </Button>
              <Button size="sm" variant="outline" onClick={() => setInviteOpen(false)}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
