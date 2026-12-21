"use client";

import { useEffect, useState } from "react";
import { BadgeCheck } from "lucide-react";

import { useAuth } from "@/features/auth/auth-context";

interface EmployeeProfile {
  employeeCode: string;
  department: string;
  designation: string | null;
  employmentStatus: string;
  joiningDate: string | null;
}

/** Shows the staff record when the signed-in user is employee/admin. */
export function EmployeeProfileCard() {
  const { user } = useAuth();
  const [employee, setEmployee] = useState<EmployeeProfile | null>(null);

  useEffect(() => {
    if (user?.role !== "employee" && user?.role !== "admin") return;
    fetch("/api/employee/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.employee && setEmployee(d.employee))
      .catch(() => {});
  }, [user?.role]);

  if (!employee) return null;

  return (
    <div className="rounded-md border border-sand/40 bg-sand/5 p-6">
      <div className="flex items-center gap-2">
        <BadgeCheck className="h-5 w-5 text-sand" aria-hidden="true" />
        <h3 className="font-serif text-xl font-medium text-espresso">Staff profile</h3>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
        {[
          ["Employee code", employee.employeeCode],
          ["Department", employee.department],
          ["Designation", employee.designation ?? "—"],
          ["Status", employee.employmentStatus],
        ].map(([term, value]) => (
          <div key={term}>
            <dt className="text-xs uppercase tracking-[0.12em] text-warm-grey">{term}</dt>
            <dd className="mt-1 font-medium text-espresso">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
