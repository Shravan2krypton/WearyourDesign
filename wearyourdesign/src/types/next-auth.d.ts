import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "customer" | "employee" | "admin";
      status?: string;
      phone?: string;
      consented?: boolean;
    } & DefaultSession["user"];
  }
}
