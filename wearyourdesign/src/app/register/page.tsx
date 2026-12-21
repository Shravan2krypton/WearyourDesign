import type { Metadata } from "next";

import { AuthFormRoute } from "@/components/auth/auth-form";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create your WearYourDesign account.",
};

export default function RegisterPage() {
  return <AuthFormRoute mode="register" />;
}
