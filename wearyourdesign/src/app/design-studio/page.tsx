import type { Metadata } from "next";

import { StudioShell } from "@/studio/components/layout/StudioShell";

export const metadata: Metadata = {
  title: "3D Design Studio",
  description:
    "WearYourDesign professional 3D & 2D product customization workstation — customize garments, fabrics, colors, layers, UV placements, and artwork.",
};

export default function DesignStudioPage() {
  return <StudioShell />;
}
