"use client";

import { useState } from "react";

import { DashboardTable } from "@/components/dashboards/dashboard-table";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export interface ReviewRow {
  id: string;
  design: string;
  designer: string;
  received: string;
  status: string;
}

const NEXT_STATUS: Record<string, string> = {
  New: "In review",
  "In review": "Feasibility check",
  "Feasibility check": "Approved",
};

/**
 * Employee review queue — frontend-only state transitions. Status changes
 * are kept in component state until the backend exists.
 */
export function ReviewQueue({ initialRows }: { initialRows: ReviewRow[] }) {
  const [rows, setRows] = useState(initialRows);
  const { showToast } = useToast();

  const advance = (id: string) => {
    setRows((prev) =>
      prev.map((row) =>
        row.id === id
          ? { ...row, status: NEXT_STATUS[row.status] ?? "Approved" }
          : row,
      ),
    );
    showToast("Status updated (preview only)", "info");
  };

  return (
    <DashboardTable
      caption="Design submissions awaiting manufacturing feasibility review"
      head={["Submission", "Design", "Designer", "Received", "Status", "Action"]}
    >
      {rows.map((row) => (
        <tr key={row.id} className="transition-colors hover:bg-soft/30">
          <td className="px-5 py-4 font-medium text-espresso">{row.id}</td>
          <td className="px-5 py-4 text-espresso">{row.design}</td>
          <td className="px-5 py-4 text-warm-grey">{row.designer}</td>
          <td className="px-5 py-4 text-warm-grey">{row.received}</td>
          <td className="px-5 py-4">
            <span
              className={cn(
                "inline-flex rounded-sm border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]",
                row.status === "Approved"
                  ? "border-sand/50 bg-sand/15 text-espresso"
                  : "border-border bg-soft/60 text-warm-grey",
              )}
            >
              {row.status}
            </span>
          </td>
          <td className="px-5 py-4">
            {row.status !== "Approved" ? (
              <button
                type="button"
                onClick={() => advance(row.id)}
                className="rounded-sm border border-espresso/25 px-3 py-1.5 text-xs font-medium text-espresso transition-colors hover:border-espresso hover:bg-soft/50"
              >
                Advance
              </button>
            ) : (
              <span className="text-xs text-warm-grey">Done</span>
            )}
          </td>
        </tr>
      ))}
    </DashboardTable>
  );
}
