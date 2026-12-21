import { redirect } from "next/navigation";

/** /account is an alias for the customer profile area. */
export default function AccountAliasPage() {
  redirect("/profile");
}
