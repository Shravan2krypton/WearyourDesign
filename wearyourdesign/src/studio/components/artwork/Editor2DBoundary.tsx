"use client";

import dynamic from "next/dynamic";

const LegacyFabricStudio = dynamic(
  () =>
    import("@/components/design-studio/design-studio-app").then(
      (mod) => mod.DesignStudioApp,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#1A1918] text-xs text-[#A9A299]">
        Loading 2D Artwork Editor (Fabric.js)…
      </div>
    ),
  },
);

/**
 * Clean 2D Artwork Editor integration boundary. Wraps the existing Fabric.js
 * 2D canvas engine so 2D artwork editing shares the same `/design-studio` route
 * without duplicating authentication, saving, or cart logic.
 */
export function Editor2DBoundary() {
  return (
    <div className="h-full w-full overflow-auto bg-[#F6F1E9]">
      <LegacyFabricStudio />
    </div>
  );
}
