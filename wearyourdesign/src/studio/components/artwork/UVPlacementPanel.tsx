"use client";

import { GARMENT_CATEGORY_CONFIGS } from "@/studio/config/product-configs";
import { useStudioStore } from "@/studio/stores/useStudioStore";
import { cn } from "@/lib/utils";

export function UVPlacementPanel() {
  const selectedCategory = useStudioStore((s) => s.selectedCategory);
  const selectedPlacementZoneId = useStudioStore((s) => s.selectedPlacementZoneId);
  const selectPlacementZone = useStudioStore((s) => s.selectPlacementZone);
  const selectedLayerId = useStudioStore((s) => s.selectedLayerId);
  const updateLayer = useStudioStore((s) => s.updateLayer);

  const cfg = GARMENT_CATEGORY_CONFIGS[selectedCategory];
  const activeZone =
    cfg.placementZones.find((z) => z.id === selectedPlacementZoneId) ??
    cfg.placementZones[0];

  const handleSelectZone = (zoneId: string) => {
    selectPlacementZone(zoneId);
    if (selectedLayerId && selectedLayerId !== "base-fabric-layer") {
      updateLayer(selectedLayerId, { placementZoneId: zoneId }, true);
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-[11px] leading-relaxed text-[#9B948B]">
        Select a product-specific print or embroidery zone for{" "}
        <strong className="text-[#F6F1E9]">{cfg.label}</strong>.
      </p>

      <div className="space-y-1.5">
        {cfg.placementZones.map((zone) => {
          const active = zone.id === activeZone?.id;
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => handleSelectZone(zone.id)}
              className={cn(
                "w-full rounded-sm border p-2.5 text-left transition-colors",
                active
                  ? "border-[#B58B62] bg-[#B58B62]/15"
                  : "border-white/10 bg-[#2A2927] hover:border-white/25",
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#F6F1E9]">
                  {zone.label}
                </span>
                <span className="font-mono text-[10px] text-[#D5BFA1]">
                  {zone.maxWidthCm} × {zone.maxHeightCm} cm
                </span>
              </div>
              <p className="mt-0.5 text-[10px] text-[#9B948B]">
                {zone.description}
              </p>
            </button>
          );
        })}
      </div>

      {activeZone ? (
        <div className="rounded-sm border border-white/10 bg-[#1A1918] p-3 text-[11px]">
          <p className="text-[10px] uppercase tracking-wider text-[#9B948B]">
            UV Target Coordinates
          </p>
          <p className="mt-1 font-mono text-[#D5BFA1]">
            Center: ({activeZone.uvCenter[0]}, {activeZone.uvCenter[1]}) · Scale:{" "}
            ({activeZone.uvScale[0]}, {activeZone.uvScale[1]})
          </p>
        </div>
      ) : null}
    </div>
  );
}
