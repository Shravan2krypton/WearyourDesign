import type { Metadata } from "next";

import { AuthFormRoute } from "@/components/auth/auth-form";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your WearYourDesign account.",
};

export default function LoginPage() {
  return <AuthFormRoute mode="login" />;
}
