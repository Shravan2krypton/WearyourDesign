import type { Metadata } from "next";

import { AuthGate } from "@/components/auth/auth-gate";
import { AdminUsersClient } from "./users-client";

export const metadata: Metadata = {
  title: "Users · Admin",
  description: "Customer and staff account management for WYD administrators.",
};

export default function AdminUsersPage() {
  return (
    <AuthGate roles={["admin"]}>
      <AdminUsersClient />
    </AuthGate>
  );
}
