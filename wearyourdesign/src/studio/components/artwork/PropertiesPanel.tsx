"use client";

import { GARMENT_CATEGORY_CONFIGS } from "@/studio/config/product-configs";
import { useStudioStore } from "@/studio/stores/useStudioStore";

export function PropertiesPanel() {
  const layers = useStudioStore((s) => s.layers);
  const selectedLayerId = useStudioStore((s) => s.selectedLayerId);
  const updateLayer = useStudioStore((s) => s.updateLayer);
  const selectedCategory = useStudioStore((s) => s.selectedCategory);
  const selectedComponentId = useStudioStore((s) => s.selectedComponentId);

  const layer = layers.find((l) => l.id === selectedLayerId);
  const cfg = GARMENT_CATEGORY_CONFIGS[selectedCategory];
  const comp = cfg.components.find((c) => c.id === selectedComponentId);

  if (!layer) {
    return (
      <p className="text-xs text-[#9B948B]">
        Select a layer or garment component to inspect its properties.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-sm border border-white/10 bg-[#1A1918] p-3 text-xs">
        <p className="text-[10px] uppercase tracking-wider text-[#9B948B]">
          Selected Layer
        </p>
        <p className="mt-0.5 font-medium text-[#F6F1E9]">{layer.name}</p>
        <p className="mt-0.5 text-[10px] text-[#9B948B]">
          Component: {comp?.label ?? layer.componentId} · Zone: {layer.placementZoneId}
        </p>
      </div>

      <div className="space-y-2.5">
        <label className="block text-[10px] text-[#9B948B]">
          <span className="flex justify-between">
            <span>Position X</span>
            <span className="font-mono text-[#F6F1E9]">{layer.x.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={-1}
            max={1}
            step={0.02}
            disabled={layer.locked}
            value={layer.x}
            onChange={(e) => updateLayer(layer.id, { x: Number(e.target.value) })}
            className="mt-1 w-full accent-[#B58B62]"
          />
        </label>

        <label className="block text-[10px] text-[#9B948B]">
          <span className="flex justify-between">
            <span>Position Y</span>
            <span className="font-mono text-[#F6F1E9]">{layer.y.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={-1}
            max={1}
            step={0.02}
            disabled={layer.locked}
            value={layer.y}
            onChange={(e) => updateLayer(layer.id, { y: Number(e.target.value) })}
            className="mt-1 w-full accent-[#B58B62]"
          />
        </label>

        <label className="block text-[10px] text-[#9B948B]">
          <span className="flex justify-between">
            <span>Scale</span>
            <span className="font-mono text-[#F6F1E9]">{layer.scale.toFixed(2)}x</span>
          </span>
          <input
            type="range"
            min={0.2}
            max={2.5}
            step={0.05}
            disabled={layer.locked}
            value={layer.scale}
            onChange={(e) => updateLayer(layer.id, { scale: Number(e.target.value) })}
            className="mt-1 w-full accent-[#B58B62]"
          />
        </label>

        <label className="block text-[10px] text-[#9B948B]">
          <span className="flex justify-between">
            <span>Rotation</span>
            <span className="font-mono text-[#F6F1E9]">{Math.round(layer.rotation)}°</span>
          </span>
          <input
            type="range"
            min={-180}
            max={180}
            step={1}
            disabled={layer.locked}
            value={layer.rotation}
            onChange={(e) => updateLayer(layer.id, { rotation: Number(e.target.value) })}
            className="mt-1 w-full accent-[#B58B62]"
          />
        </label>

        <label className="block text-[10px] text-[#9B948B]">
          <span className="flex justify-between">
            <span>Opacity</span>
            <span className="font-mono text-[#F6F1E9]">{Math.round(layer.opacity * 100)}%</span>
          </span>
          <input
            type="range"
            min={0.05}
            max={1}
            step={0.05}
            value={layer.opacity}
            onChange={(e) => updateLayer(layer.id, { opacity: Number(e.target.value) })}
            className="mt-1 w-full accent-[#B58B62]"
          />
        </label>
      </div>
    </div>
  );
}
