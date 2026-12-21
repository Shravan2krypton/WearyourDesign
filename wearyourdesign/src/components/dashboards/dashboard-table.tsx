import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface DashboardTableProps {
  head: string[];
  children: ReactNode;
  caption?: string;
  className?: string;
}

/** Shared responsive table shell for dashboard queues. */
export function DashboardTable({ head, children, caption, className }: DashboardTableProps) {
  return (
    <div className={cn("overflow-x-auto rounded-md border border-border bg-surface", className)}>
      <table className="w-full min-w-[640px] text-left text-sm">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead>
          <tr className="border-b border-border bg-soft/50">
            {head.map((label) => (
              <th
                key={label}
                scope="col"
                className="px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-warm-grey"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">{children}</tbody>
      </table>
    </div>
  );
}
