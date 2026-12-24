"use client";

import {
  Box,
  Layers,
  MapPin,
  Palette,
  Sliders,
  Sparkles,
} from "lucide-react";

import { AIAssistant } from "@/studio/components/ai/AIAssistant";
import { ArtworkPanel } from "@/studio/components/artwork/ArtworkPanel";
import { PropertiesPanel } from "@/studio/components/artwork/PropertiesPanel";
import { UVPlacementPanel } from "@/studio/components/artwork/UVPlacementPanel";
import { LayerManager } from "@/studio/components/layers/LayerManager";
import { MaterialEditor } from "@/studio/components/materials/MaterialEditor";
import { useStudioStore } from "@/studio/stores/useStudioStore";
import type { StudioRightTab } from "@/studio/types";
import { cn } from "@/lib/utils";

const TABS: Array<{ id: StudioRightTab; label: string; icon: typeof Layers }> = [
  { id: "layers", label: "Layers", icon: Layers },
  { id: "artwork", label: "Artwork", icon: Box },
  { id: "materials", label: "Materials", icon: Palette },
  { id: "properties", label: "Props", icon: Sliders },
  { id: "uv-placement", label: "UV", icon: MapPin },
  { id: "ai-assistant", label: "AI", icon: Sparkles },
];

export function RightSidebar() {
  const rightTab = useStudioStore((s) => s.rightTab);
  const setRightTab = useStudioStore((s) => s.setRightTab);

  return (
    <aside className="flex h-full w-full flex-col border-l border-white/10 bg-[#21201E] text-[#E6E0D6] lg:w-[312px]">
      <nav
        aria-label="Inspector Tabs"
        className="grid grid-cols-6 border-b border-white/10 bg-[#1A1918] p-1"
      >
        {TABS.map((tab) => {
          const active = rightTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRightTab(tab.id)}
              title={tab.label}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 rounded-sm py-1.5 text-[10px] font-medium transition-colors",
                active
                  ? "bg-[#2A2927] text-[#F6F1E9] ring-1 ring-[#B58B62]/60"
                  : "text-[#8F8880] hover:text-[#F6F1E9]",
              )}
            >
              <tab.icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="flex-1 overflow-y-auto p-3.5">
        {rightTab === "layers" ? <LayerManager /> : null}
        {rightTab === "artwork" ? <ArtworkPanel /> : null}
        {rightTab === "materials" ? <MaterialEditor /> : null}
        {rightTab === "properties" ? <PropertiesPanel /> : null}
        {rightTab === "uv-placement" ? <UVPlacementPanel /> : null}
        {rightTab === "ai-assistant" ? <AIAssistant /> : null}
      </div>
    </aside>
  );
}
