import { redirect } from "next/navigation";

/** Canonical studio route alias — /design-studio remains the primary URL. */
export default function StudioAliasPage() {
  redirect("/design-studio");
}
