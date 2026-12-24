"use client";

import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  Lock,
  Plus,
  Trash2,
  Unlock,
} from "lucide-react";
import { useState } from "react";

import { useStudioStore } from "@/studio/stores/useStudioStore";
import type { StudioLayerType } from "@/studio/types";
import { cn } from "@/lib/utils";

const LAYER_TYPES: Array<{ id: StudioLayerType; label: string }> = [
  { id: "artwork", label: "Artwork" },
  { id: "logo", label: "Logo" },
  { id: "text", label: "Text" },
  { id: "pattern", label: "Pattern" },
  { id: "embroidery", label: "Embroidery" },
  { id: "texture", label: "Texture" },
  { id: "custom-graphic", label: "Custom Graphic" },
];

export function LayerManager() {
  const layers = useStudioStore((s) => s.layers);
  const selectedLayerId = useStudioStore((s) => s.selectedLayerId);
  const addLayer = useStudioStore((s) => s.addLayer);
  const selectLayer = useStudioStore((s) => s.selectLayer);
  const renameLayer = useStudioStore((s) => s.renameLayer);
  const toggleLayerVisibility = useStudioStore((s) => s.toggleLayerVisibility);
  const toggleLayerLock = useStudioStore((s) => s.toggleLayerLock);
  const duplicateLayer = useStudioStore((s) => s.duplicateLayer);
  const deleteLayer = useStudioStore((s) => s.deleteLayer);
  const reorderLayer = useStudioStore((s) => s.reorderLayer);

  const [newType, setNewType] = useState<StudioLayerType>("artwork");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");

  const handleAdd = () => {
    const label = LAYER_TYPES.find((t) => t.id === newType)?.label ?? "Layer";
    addLayer({
      name: `${label} ${layers.length}`,
      type: newType,
      colorHex: "#B58B62",
      textContent: newType === "text" ? "WYD STUDIO" : undefined,
    });
  };

  return (
    <div className="space-y-3">
      {/* Add layer bar */}
      <div className="flex items-center gap-1.5">
        <select
          value={newType}
          onChange={(e) => setNewType(e.target.value as StudioLayerType)}
          aria-label="New layer type"
          className="h-8 flex-1 rounded-sm border border-white/10 bg-[#1A1918] px-2 text-xs text-[#F6F1E9] focus:border-[#B58B62] focus:outline-none"
        >
          {LAYER_TYPES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex h-8 items-center gap-1 rounded-sm bg-[#B58B62] px-2.5 text-xs font-medium text-[#1A1918] transition-colors hover:bg-[#C9A278]"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add
        </button>
      </div>

      {/* Layer stack */}
      <ul className="space-y-1.5">
        {layers.map((layer, index) => {
          const active = layer.id === selectedLayerId;
          const isBase = layer.id === "base-fabric-layer";
          return (
            <li
              key={layer.id}
              className={cn(
                "rounded-sm border p-2 transition-colors",
                active
                  ? "border-[#B58B62] bg-[#B58B62]/15"
                  : "border-white/10 bg-[#2A2927] hover:border-white/20",
              )}
            >
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => selectLayer(layer.id)}
                  onDoubleClick={() => {
                    setEditingId(layer.id);
                    setEditingName(layer.name);
                  }}
                  className="min-w-0 flex-1 text-left"
                >
                  {editingId === layer.id ? (
                    <input
                      type="text"
                      autoFocus
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onBlur={() => {
                        renameLayer(layer.id, editingName.trim() || layer.name);
                        setEditingId(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          renameLayer(layer.id, editingName.trim() || layer.name);
                          setEditingId(null);
                        }
                      }}
                      className="w-full rounded-sm border border-[#B58B62] bg-[#1A1918] px-1.5 py-0.5 text-xs text-[#F6F1E9] focus:outline-none"
                    />
                  ) : (
                    <>
                      <span className="block truncate text-xs font-medium text-[#F6F1E9]">
                        {layer.name}
                      </span>
                      <span className="block text-[10px] uppercase tracking-wider text-[#9B948B]">
                        {layer.type.replace("-", " ")} · {layer.placementZoneId}
                      </span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => reorderLayer(layer.id, "up")}
                  disabled={index === 0}
                  aria-label="Move layer up"
                  className="rounded p-1 text-[#9B948B] hover:bg-white/10 hover:text-[#F6F1E9] disabled:opacity-30"
                >
                  <ArrowUp className="h-3 w-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => reorderLayer(layer.id, "down")}
                  disabled={index === layers.length - 1}
                  aria-label="Move layer down"
                  className="rounded p-1 text-[#9B948B] hover:bg-white/10 hover:text-[#F6F1E9] disabled:opacity-30"
                >
                  <ArrowDown className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-1.5 flex items-center justify-end gap-1 border-t border-white/10 pt-1.5">
                <button
                  type="button"
                  onClick={() => toggleLayerVisibility(layer.id)}
                  aria-label={layer.visible ? "Hide layer" : "Show layer"}
                  className="rounded p-1 text-[#9B948B] hover:bg-white/10 hover:text-[#F6F1E9]"
                >
                  {layer.visible ? (
                    <Eye className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <EyeOff className="h-3 w-3" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => toggleLayerLock(layer.id)}
                  aria-label={layer.locked ? "Unlock layer" : "Lock layer"}
                  className="rounded p-1 text-[#9B948B] hover:bg-white/10 hover:text-[#F6F1E9]"
                >
                  {layer.locked ? (
                    <Lock className="h-3 w-3 text-[#B58B62]" aria-hidden="true" />
                  ) : (
                    <Unlock className="h-3 w-3" aria-hidden="true" />
                  )}
                </button>
                {!isBase ? (
                  <>
                    <button
                      type="button"
                      onClick={() => duplicateLayer(layer.id)}
                      aria-label="Duplicate layer"
                      className="rounded p-1 text-[#9B948B] hover:bg-white/10 hover:text-[#F6F1E9]"
                    >
                      <Copy className="h-3 w-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteLayer(layer.id)}
                      aria-label="Delete layer"
                      className="rounded p-1 text-[#9B948B] hover:bg-red-500/20 hover:text-red-300"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
