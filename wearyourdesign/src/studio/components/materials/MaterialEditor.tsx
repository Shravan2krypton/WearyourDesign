"use client";

import { FABRIC_PRESETS, GARMENT_CATEGORY_CONFIGS } from "@/studio/config/product-configs";
import { useStudioStore } from "@/studio/stores/useStudioStore";

export function MaterialEditor() {
  const selectedCategory = useStudioStore((s) => s.selectedCategory);
  const selectedComponentId = useStudioStore((s) => s.selectedComponentId);
  const selectComponent = useStudioStore((s) => s.selectComponent);
  const componentMaterials = useStudioStore((s) => s.componentMaterials);
  const setComponentMaterialProps = useStudioStore((s) => s.setComponentMaterialProps);

  const cfg = GARMENT_CATEGORY_CONFIGS[selectedCategory];
  const mat = componentMaterials[selectedComponentId];

  if (!mat) return null;

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9B948B]">
          Active Component
          <select
            value={selectedComponentId}
            onChange={(e) => selectComponent(e.target.value)}
            className="mt-1.5 h-8 w-full rounded-sm border border-white/10 bg-[#1A1918] px-2 text-xs text-[#F6F1E9] focus:border-[#B58B62] focus:outline-none"
          >
            {cfg.components.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="rounded-sm border border-white/10 bg-[#1A1918] p-3 text-xs">
        <div className="flex justify-between">
          <span className="text-[#9B948B]">Fabric Preset</span>
          <span className="font-medium text-[#F6F1E9]">
            {FABRIC_PRESETS[mat.fabric].label}
          </span>
        </div>
        <div className="mt-1.5 flex items-center justify-between">
          <span className="text-[#9B948B]">Base Color</span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#D5BFA1]">
            <span
              className="h-3 w-3 rounded-full border border-white/25"
              style={{ backgroundColor: mat.colorHex }}
            />
            {mat.colorHex.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="space-y-3 border-t border-white/10 pt-3">
        <label className="block text-[10px] text-[#9B948B]">
          <span className="flex justify-between">
            <span>Surface Roughness</span>
            <span className="font-mono text-[#F6F1E9]">{mat.roughness.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={0.05}
            max={1}
            step={0.01}
            value={mat.roughness}
            onChange={(e) =>
              setComponentMaterialProps(selectedComponentId, {
                roughness: Number(e.target.value),
              })
            }
            className="mt-1 w-full accent-[#B58B62]"
          />
        </label>

        <label className="block text-[10px] text-[#9B948B]">
          <span className="flex justify-between">
            <span>Metalness</span>
            <span className="font-mono text-[#F6F1E9]">{mat.metalness.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={mat.metalness}
            onChange={(e) =>
              setComponentMaterialProps(selectedComponentId, {
                metalness: Number(e.target.value),
              })
            }
            className="mt-1 w-full accent-[#B58B62]"
          />
        </label>

        <label className="block text-[10px] text-[#9B948B]">
          <span className="flex justify-between">
            <span>Weave Normal Intensity</span>
            <span className="font-mono text-[#F6F1E9]">
              {mat.normalIntensity.toFixed(3)}
            </span>
          </span>
          <input
            type="range"
            min={0}
            max={0.05}
            step={0.002}
            value={mat.normalIntensity}
            onChange={(e) =>
              setComponentMaterialProps(selectedComponentId, {
                normalIntensity: Number(e.target.value),
              })
            }
            className="mt-1 w-full accent-[#B58B62]"
          />
        </label>
      </div>
    </div>
  );
}
