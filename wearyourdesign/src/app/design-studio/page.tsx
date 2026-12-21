import type { Metadata } from "next";

import { DesignStudioApp } from "@/components/design-studio/design-studio-app";

export const metadata: Metadata = {
  title: "Design Studio",
  description:
    "Interactive WearYourDesign customization studio — design clothing, accessories, and jewellery with live mockups, curved text, uploads, templates, layers, export, and shopping bag integration.",
};

export default function DesignStudioPage() {
  return <DesignStudioApp />;
}
