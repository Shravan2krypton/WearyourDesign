"use client";

import {
  FABRIC_PRESETS,
  GARMENT_CATEGORY_CONFIGS,
  GARMENT_CATEGORY_LIST,
  STUDIO_COLOR_PALETTE,
  inferGarmentCategory,
} from "@/studio/config/product-configs";
import { useStudioStore } from "@/studio/stores/useStudioStore";
import type { FabricType, StudioGarmentCategory } from "@/studio/types";
import { cn, formatPriceINR } from "@/lib/utils";

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return { r: 246, g: 241, b: 233 };
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function rgbToHex(r: number, g: number, b: number): string {
  const c = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`.toUpperCase();
}

export function LeftSidebar() {
  const selectedCategory = useStudioStore((s) => s.selectedCategory);
  const selectCategory = useStudioStore((s) => s.selectCategory);
  const catalogProducts = useStudioStore((s) => s.catalogProducts);
  const catalogLoading = useStudioStore((s) => s.catalogLoading);
  const selectedProduct = useStudioStore((s) => s.selectedProduct);
  const selectProduct = useStudioStore((s) => s.selectProduct);
  const selectedSize = useStudioStore((s) => s.selectedSize);
  const setSelectedSize = useStudioStore((s) => s.setSelectedSize);

  const selectedComponentId = useStudioStore((s) => s.selectedComponentId);
  const selectComponent = useStudioStore((s) => s.selectComponent);
  const componentMaterials = useStudioStore((s) => s.componentMaterials);
  const recentColors = useStudioStore((s) => s.recentColors);
  const setComponentColor = useStudioStore((s) => s.setComponentColor);
  const setComponentFabric = useStudioStore((s) => s.setComponentFabric);

  const cfg = GARMENT_CATEGORY_CONFIGS[selectedCategory];
  const activeMaterial = componentMaterials[selectedComponentId];
  const currentHex = activeMaterial?.colorHex ?? "#F6F1E9";
  const rgb = hexToRgb(currentHex);

  const categoryProducts = catalogProducts.filter(
    (p) => inferGarmentCategory(p) === selectedCategory,
  );

  return (
    <aside className="flex h-full w-full flex-col overflow-y-auto border-r border-white/10 bg-[#21201E] text-[#E6E0D6] lg:w-[296px]">
      {/* 1. Garment Categories */}
      <section className="border-b border-white/10 p-3.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9B948B]">
          Garment Categories
        </p>
        <div className="mt-2.5 grid grid-cols-3 gap-1">
          {GARMENT_CATEGORY_LIST.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => selectCategory(cat.id as StudioGarmentCategory)}
                className={cn(
                  "rounded-sm border px-2 py-1.5 text-left text-[11px] font-medium leading-tight transition-colors",
                  active
                    ? "border-[#B58B62] bg-[#B58B62]/20 text-[#F6F1E9]"
                    : "border-white/5 bg-[#2A2927] text-[#B5AEA4] hover:border-white/20 hover:text-[#F6F1E9]",
                )}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Catalog Product Selector */}
      <section className="border-b border-white/10 p-3.5">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9B948B]">
            Catalog Product
          </p>
          <span className="text-[10px] text-[#7D766E]">
            {catalogLoading ? "Loading…" : `${categoryProducts.length} items`}
          </span>
        </div>

        {catalogLoading ? (
          <div className="mt-2.5 space-y-2">
            <div className="h-12 animate-pulse rounded-sm bg-white/5" />
            <div className="h-12 animate-pulse rounded-sm bg-white/5" />
          </div>
        ) : categoryProducts.length === 0 ? (
          <p className="mt-2.5 rounded-sm border border-dashed border-white/10 bg-white/[0.02] p-3 text-[11px] text-[#9B948B]">
            No catalog SKUs mapped to {cfg.label} yet. Using {cfg.label} 3D base
            configuration.
          </p>
        ) : (
          <div className="mt-2.5 max-h-40 space-y-1.5 overflow-y-auto pr-1">
            {categoryProducts.map((p) => {
              const active = selectedProduct?.id === p.id;
              const outOfStock = p.stockQuantity !== undefined && p.stockQuantity <= 0;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectProduct(p)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-sm border p-2 text-left transition-colors",
                    active
                      ? "border-[#B58B62] bg-[#B58B62]/15"
                      : "border-white/5 bg-[#2A2927] hover:border-white/20",
                  )}
                >
                  <div className="h-9 w-9 shrink-0 overflow-hidden rounded-sm bg-[#1A1918]">
                    {p.image.src ? (
                      <img
                        src={p.image.src}
                        alt={p.name}
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-[#F6F1E9]">
                      {p.name}
                    </p>
                    <p className="text-[10px] text-[#9B948B]">
                      {formatPriceINR(p.price)} ·{" "}
                      {outOfStock ? "Out of stock" : "Available"}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {selectedProduct?.sizes?.length ? (
          <div className="mt-3">
            <p className="text-[10px] uppercase tracking-wider text-[#9B948B]">
              Available Sizes
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {selectedProduct.sizes.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  className={cn(
                    "min-w-8 rounded-sm border px-2 py-1 text-[10px] font-medium",
                    selectedSize === sz
                      ? "border-[#B58B62] bg-[#B58B62] text-[#1A1918]"
                      : "border-white/10 bg-[#2A2927] text-[#C5BEB5] hover:border-white/25",
                  )}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {/* 3. Component Selector */}
      <section className="border-b border-white/10 p-3.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9B948B]">
          Garment Components
        </p>
        <div className="mt-2 flex flex-wrap gap-1">
          {cfg.components.map((comp) => {
            const active = selectedComponentId === comp.id;
            const compColor = componentMaterials[comp.id]?.colorHex ?? comp.defaultColorHex;
            return (
              <button
                key={comp.id}
                type="button"
                onClick={() => selectComponent(comp.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-[11px] transition-colors",
                  active
                    ? "border-[#B58B62] bg-[#B58B62]/20 text-[#F6F1E9]"
                    : "border-white/10 bg-[#2A2927] text-[#B5AEA4] hover:text-[#F6F1E9]",
                )}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full border border-white/25"
                  style={{ backgroundColor: compColor }}
                  aria-hidden="true"
                />
                {comp.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Color Editor */}
      <section className="border-b border-white/10 p-3.5">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9B948B]">
            Color Editor
          </p>
          <span className="font-mono text-[10px] text-[#D5BFA1]">
            {currentHex.toUpperCase()}
          </span>
        </div>

        <div className="mt-2.5 grid grid-cols-5 gap-1.5">
          {STUDIO_COLOR_PALETTE.map((swatch) => {
            const active = currentHex.toUpperCase() === swatch.hex.toUpperCase();
            return (
              <button
                key={swatch.hex}
                type="button"
                title={swatch.label}
                aria-label={`Set color ${swatch.label}`}
                onClick={() => setComponentColor(selectedComponentId, swatch.hex)}
                className={cn(
                  "h-7 rounded-sm border transition-transform hover:scale-105",
                  active
                    ? "border-[#F6F1E9] ring-1 ring-[#B58B62]"
                    : "border-white/15",
                )}
                style={{ backgroundColor: swatch.hex }}
              />
            );
          })}
        </div>

        {/* HEX + Picker */}
        <div className="mt-3 flex items-center gap-2">
          <input
            type="color"
            value={currentHex}
            onChange={(e) => setComponentColor(selectedComponentId, e.target.value)}
            aria-label="Color picker"
            className="h-7 w-9 cursor-pointer rounded-sm border border-white/15 bg-transparent"
          />
          <input
            type="text"
            value={currentHex.toUpperCase()}
            onChange={(e) => {
              const v = e.target.value;
              if (/^#[0-9a-fA-F]{6}$/.test(v)) {
                setComponentColor(selectedComponentId, v);
              }
            }}
            aria-label="Custom HEX color"
            maxLength={7}
            className="h-7 flex-1 rounded-sm border border-white/10 bg-[#1A1918] px-2 font-mono text-xs text-[#F6F1E9] focus:border-[#B58B62] focus:outline-none"
          />
        </div>

        {/* RGB Controls */}
        <div className="mt-2.5 space-y-1.5 text-[10px] text-[#9B948B]">
          {(
            [
              { key: "r", label: "R", val: rgb.r },
              { key: "g", label: "G", val: rgb.g },
              { key: "b", label: "B", val: rgb.b },
            ] as const
          ).map((ch) => (
            <label key={ch.key} className="flex items-center gap-2">
              <span className="w-3 font-mono">{ch.label}</span>
              <input
                type="range"
                min={0}
                max={255}
                value={ch.val}
                onChange={(e) => {
                  const next = { ...rgb, [ch.key]: Number(e.target.value) };
                  setComponentColor(
                    selectedComponentId,
                    rgbToHex(next.r, next.g, next.b),
                  );
                }}
                className="flex-1 accent-[#B58B62]"
              />
              <span className="w-7 text-right font-mono text-[#E6E0D6]">
                {ch.val}
              </span>
            </label>
          ))}
        </div>

        {/* Recent Colors */}
        {recentColors.length > 0 ? (
          <div className="mt-3">
            <p className="text-[10px] text-[#9B948B]">Recently Used</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {recentColors.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setComponentColor(selectedComponentId, hex)}
                  aria-label={`Recent color ${hex}`}
                  className="h-5 w-5 rounded-full border border-white/20"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {/* 5. Fabric Selector */}
      <section className="p-3.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9B948B]">
          Fabric &amp; Material
        </p>
        <div className="mt-2 space-y-1.5">
          {cfg.supportedFabrics.map((fabId: FabricType) => {
            const preset = FABRIC_PRESETS[fabId];
            const active = activeMaterial?.fabric === fabId;
            return (
              <button
                key={fabId}
                type="button"
                onClick={() => setComponentFabric(selectedComponentId, fabId)}
                className={cn(
                  "w-full rounded-sm border p-2 text-left transition-colors",
                  active
                    ? "border-[#B58B62] bg-[#B58B62]/15"
                    : "border-white/5 bg-[#2A2927] hover:border-white/20",
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#F6F1E9]">
                    {preset.label}
                  </span>
                  <span className="font-mono text-[10px] text-[#9B948B]">
                    R:{preset.roughness.toFixed(2)}
                  </span>
                </div>
                <p className="mt-0.5 text-[10px] leading-snug text-[#9B948B]">
                  {preset.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </aside>
  );
}
