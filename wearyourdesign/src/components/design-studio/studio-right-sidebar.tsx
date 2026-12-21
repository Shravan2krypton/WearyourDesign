"use client";

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  BringToFront,
  Copy,
  Crop,
  Eraser,
  FlipHorizontal2,
  FlipVertical2,
  Italic,
  PenTool,
  SendToBack,
  Trash2,
} from "lucide-react";

import { STUDIO_FONTS } from "@/config/studio-templates";
import { cn, formatPriceINR } from "@/lib/utils";
import type { SavedCustomDesign, StudioProduct, StudioProductView } from "@/types/studio";

export interface SelectedObjectState {
  id: string;
  name: string;
  kind: "text" | "image" | "shape" | "group" | "other";
  x: number;
  y: number;
  width: number;
  height: number;
  angle: number;
  opacity: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
  flipX: boolean;
  flipY: boolean;
  locked: boolean;
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  fontStyle?: string;
  textAlign?: string;
  charSpacing?: number;
  curved?: boolean;
  curveAmount?: number;
}

interface StudioRightSidebarProps {
  selected: SelectedObjectState | null;
  product: StudioProduct;
  activeView: StudioProductView;
  selectedColorHex: string;
  selectedColorLabel: string;
  selectedSize?: string;
  savedDesigns: SavedCustomDesign[];
  onSelectSize: (size: string) => void;
  onUpdateProp: (patch: Partial<SelectedObjectState>) => void;
  onCenterObject: () => void;
  onArrange: (mode: "front" | "forward" | "backward" | "back") => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onCropImage: (preset: "square" | "circle" | "reset") => void;
  onRemoveImageBg: () => void;
  onReopenDesign: (design: SavedCustomDesign) => void;
}

export function StudioRightSidebar(props: StudioRightSidebarProps) {
  const { selected, product, activeView } = props;
  const totalPrice = product.basePrice + product.customizationFee;

  return (
    <aside className="flex h-full w-full shrink-0 flex-col overflow-y-auto border-l border-border bg-surface p-4 lg:w-[292px]">
      {selected ? (
        <div className="space-y-5">
          <div className="flex items-start justify-between gap-2 border-b border-border pb-3">
            <div className="min-w-0">
              <p className="wyd-eyebrow">Properties</p>
              <h2 className="mt-1 truncate font-serif text-xl font-medium text-espresso">
                {selected.name}
              </h2>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={props.onDuplicate}
                title="Duplicate"
                aria-label="Duplicate object"
                className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border text-espresso hover:bg-soft/60"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={props.onDelete}
                title="Delete"
                aria-label="Delete object"
                className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border text-warm-grey hover:border-red-300 hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Position & Dimensions */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="wyd-eyebrow">Transform</p>
              <button
                type="button"
                onClick={props.onCenterObject}
                className="text-[11px] font-medium text-sand underline-offset-2 hover:underline"
              >
                Snap center
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="text-[10px] text-warm-grey">
                X (px)
                <input
                  type="number"
                  value={Math.round(selected.x)}
                  onChange={(e) => props.onUpdateProp({ x: Number(e.target.value) })}
                  className="mt-1 h-8 w-full rounded-sm border border-border bg-ivory/60 px-2 text-xs text-espresso focus:border-sand focus:outline-none"
                />
              </label>
              <label className="text-[10px] text-warm-grey">
                Y (px)
                <input
                  type="number"
                  value={Math.round(selected.y)}
                  onChange={(e) => props.onUpdateProp({ y: Number(e.target.value) })}
                  className="mt-1 h-8 w-full rounded-sm border border-border bg-ivory/60 px-2 text-xs text-espresso focus:border-sand focus:outline-none"
                />
              </label>
              <label className="text-[10px] text-warm-grey">
                Width (px)
                <input
                  type="number"
                  min={16}
                  value={Math.round(selected.width)}
                  onChange={(e) => props.onUpdateProp({ width: Math.max(16, Number(e.target.value)) })}
                  className="mt-1 h-8 w-full rounded-sm border border-border bg-ivory/60 px-2 text-xs text-espresso focus:border-sand focus:outline-none"
                />
              </label>
              <label className="text-[10px] text-warm-grey">
                Height (px)
                <input
                  type="number"
                  min={16}
                  value={Math.round(selected.height)}
                  onChange={(e) => props.onUpdateProp({ height: Math.max(16, Number(e.target.value)) })}
                  className="mt-1 h-8 w-full rounded-sm border border-border bg-ivory/60 px-2 text-xs text-espresso focus:border-sand focus:outline-none"
                />
              </label>
            </div>

            {/* Rotation & Opacity */}
            <label className="block text-[10px] text-warm-grey">
              <span className="flex justify-between">
                <span>Rotation</span>
                <span className="font-mono text-espresso">{Math.round(selected.angle)}°</span>
              </span>
              <input
                type="range"
                min={-180}
                max={180}
                value={Math.round(selected.angle)}
                onChange={(e) => props.onUpdateProp({ angle: Number(e.target.value) })}
                className="mt-1 w-full accent-[#B58B62]"
              />
            </label>
            <label className="block text-[10px] text-warm-grey">
              <span className="flex justify-between">
                <span>Opacity</span>
                <span className="font-mono text-espresso">{Math.round(selected.opacity * 100)}%</span>
              </span>
              <input
                type="range"
                min={5}
                max={100}
                value={Math.round(selected.opacity * 100)}
                onChange={(e) => props.onUpdateProp({ opacity: Number(e.target.value) / 100 })}
                className="mt-1 w-full accent-[#B58B62]"
              />
            </label>

            {/* Flip buttons */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => props.onUpdateProp({ flipX: !selected.flipX })}
                className={cn(
                  "inline-flex h-8 items-center justify-center gap-1.5 rounded-sm border text-xs transition-colors",
                  selected.flipX
                    ? "border-sand bg-soft/60 text-espresso"
                    : "border-border text-warm-grey hover:text-espresso",
                )}
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" aria-hidden="true" />
                Flip H
              </button>
              <button
                type="button"
                onClick={() => props.onUpdateProp({ flipY: !selected.flipY })}
                className={cn(
                  "inline-flex h-8 items-center justify-center gap-1.5 rounded-sm border text-xs transition-colors",
                  selected.flipY
                    ? "border-sand bg-soft/60 text-espresso"
                    : "border-border text-warm-grey hover:text-espresso",
                )}
              >
                <FlipVertical2 className="h-3.5 w-3.5" aria-hidden="true" />
                Flip V
              </button>
            </div>
          </div>

          {/* Colors (for text / shapes / graphics) */}
          {selected.kind !== "image" ? (
            <div className="space-y-2 border-t border-border pt-4">
              <p className="wyd-eyebrow">Color</p>
              <div className="grid grid-cols-2 gap-2">
                <label className="text-[10px] text-warm-grey">
                  Fill
                  <div className="mt-1 flex items-center gap-2 rounded-sm border border-border bg-ivory/60 px-2 py-1">
                    <input
                      type="color"
                      value={selected.fill || "#22201E"}
                      onChange={(e) => props.onUpdateProp({ fill: e.target.value })}
                      className="h-6 w-6 cursor-pointer border-0 bg-transparent"
                      aria-label="Fill color"
                    />
                    <span className="truncate font-mono text-[10px] uppercase text-espresso">
                      {selected.fill || "#22201E"}
                    </span>
                  </div>
                </label>
                <label className="text-[10px] text-warm-grey">
                  Stroke
                  <div className="mt-1 flex items-center gap-2 rounded-sm border border-border bg-ivory/60 px-2 py-1">
                    <input
                      type="color"
                      value={selected.stroke || "#B58B62"}
                      onChange={(e) => props.onUpdateProp({ stroke: e.target.value })}
                      className="h-6 w-6 cursor-pointer border-0 bg-transparent"
                      aria-label="Stroke color"
                    />
                    <span className="truncate font-mono text-[10px] uppercase text-espresso">
                      {selected.stroke || "none"}
                    </span>
                  </div>
                </label>
              </div>
            </div>
          ) : null}

          {/* TEXT SETTINGS */}
          {selected.kind === "text" ? (
            <div className="space-y-3 border-t border-border pt-4">
              <p className="wyd-eyebrow">Typography</p>
              <label className="block text-[10px] text-warm-grey">
                Content
                <input
                  type="text"
                  value={selected.text ?? ""}
                  onChange={(e) => props.onUpdateProp({ text: e.target.value })}
                  className="mt-1 h-8 w-full rounded-sm border border-border bg-ivory/60 px-2.5 text-xs text-espresso focus:border-sand focus:outline-none"
                />
              </label>
              <label className="block text-[10px] text-warm-grey">
                Font Family
                <select
                  value={selected.fontFamily ?? STUDIO_FONTS[0].family}
                  onChange={(e) => props.onUpdateProp({ fontFamily: e.target.value })}
                  className="mt-1 h-8 w-full rounded-sm border border-border bg-ivory/60 px-2 text-xs text-espresso focus:border-sand focus:outline-none"
                >
                  {STUDIO_FONTS.map((f) => (
                    <option key={f.id} value={f.family}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="text-[10px] text-warm-grey">
                  Size
                  <input
                    type="number"
                    min={8}
                    max={140}
                    value={Math.round(selected.fontSize ?? 28)}
                    onChange={(e) => props.onUpdateProp({ fontSize: Number(e.target.value) })}
                    className="mt-1 h-8 w-full rounded-sm border border-border bg-ivory/60 px-2 text-xs text-espresso focus:border-sand focus:outline-none"
                  />
                </label>
                <label className="text-[10px] text-warm-grey">
                  Spacing
                  <input
                    type="number"
                    min={-100}
                    max={800}
                    step={20}
                    value={Math.round(selected.charSpacing ?? 0)}
                    onChange={(e) => props.onUpdateProp({ charSpacing: Number(e.target.value) })}
                    className="mt-1 h-8 w-full rounded-sm border border-border bg-ivory/60 px-2 text-xs text-espresso focus:border-sand focus:outline-none"
                  />
                </label>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    props.onUpdateProp({
                      fontWeight: selected.fontWeight === "700" ? "400" : "700",
                    })
                  }
                  aria-label="Bold"
                  className={cn(
                    "inline-flex h-8 flex-1 items-center justify-center rounded-sm border transition-colors",
                    selected.fontWeight === "700"
                      ? "border-espresso bg-espresso text-ivory"
                      : "border-border text-espresso hover:bg-soft/60",
                  )}
                >
                  <Bold className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    props.onUpdateProp({
                      fontStyle: selected.fontStyle === "italic" ? "normal" : "italic",
                    })
                  }
                  aria-label="Italic"
                  className={cn(
                    "inline-flex h-8 flex-1 items-center justify-center rounded-sm border transition-colors",
                    selected.fontStyle === "italic"
                      ? "border-espresso bg-espresso text-ivory"
                      : "border-border text-espresso hover:bg-soft/60",
                  )}
                >
                  <Italic className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                {(
                  [
                    { id: "left", icon: AlignLeft },
                    { id: "center", icon: AlignCenter },
                    { id: "right", icon: AlignRight },
                  ] as const
                ).map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => props.onUpdateProp({ textAlign: a.id })}
                    aria-label={`Align ${a.id}`}
                    className={cn(
                      "inline-flex h-8 flex-1 items-center justify-center rounded-sm border transition-colors",
                      selected.textAlign === a.id
                        ? "border-sand bg-soft/70 text-espresso"
                        : "border-border text-warm-grey hover:text-espresso",
                    )}
                  >
                    <a.icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ))}
              </div>

              {/* Curved Text */}
              <div className="rounded-sm border border-border bg-ivory/60 p-2.5">
                <label className="flex items-center justify-between text-xs font-medium text-espresso">
                  <span>Curved Arc Text</span>
                  <input
                    type="checkbox"
                    checked={Boolean(selected.curved)}
                    onChange={(e) =>
                      props.onUpdateProp({
                        curved: e.target.checked,
                        curveAmount: selected.curveAmount ?? 28,
                      })
                    }
                    className="h-4 w-4 accent-[#B58B62]"
                  />
                </label>
                {selected.curved ? (
                  <label className="mt-2 block text-[10px] text-warm-grey">
                    <span className="flex justify-between">
                      <span>Curve Arc</span>
                      <span className="font-mono text-espresso">
                        {selected.curveAmount ?? 28}
                      </span>
                    </span>
                    <input
                      type="range"
                      min={-60}
                      max={60}
                      value={selected.curveAmount ?? 28}
                      onChange={(e) =>
                        props.onUpdateProp({ curveAmount: Number(e.target.value) })
                      }
                      className="mt-1 w-full accent-[#B58B62]"
                    />
                  </label>
                ) : null}
              </div>
            </div>
          ) : null}

          {/* IMAGE TOOLS */}
          {selected.kind === "image" ? (
            <div className="space-y-2.5 border-t border-border pt-4">
              <p className="wyd-eyebrow">Image Tools</p>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => props.onCropImage("square")}
                  className="inline-flex h-8 items-center justify-center gap-1 rounded-sm border border-border text-[10px] font-medium text-espresso hover:bg-soft/60"
                >
                  <Crop className="h-3 w-3" aria-hidden="true" />
                  Square
                </button>
                <button
                  type="button"
                  onClick={() => props.onCropImage("circle")}
                  className="inline-flex h-8 items-center justify-center gap-1 rounded-sm border border-border text-[10px] font-medium text-espresso hover:bg-soft/60"
                >
                  Circle
                </button>
                <button
                  type="button"
                  onClick={() => props.onCropImage("reset")}
                  className="inline-flex h-8 items-center justify-center gap-1 rounded-sm border border-border text-[10px] font-medium text-warm-grey hover:text-espresso"
                >
                  Full
                </button>
              </div>
              <button
                type="button"
                onClick={props.onRemoveImageBg}
                className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-sm border border-sand/60 bg-sand/10 text-xs font-medium text-espresso transition-colors hover:bg-sand/20"
              >
                <Eraser className="h-3.5 w-3.5 text-sand" aria-hidden="true" />
                Remove Light Background
              </button>
            </div>
          ) : null}

          {/* Layer Arrangement */}
          <div className="space-y-2 border-t border-border pt-4">
            <p className="wyd-eyebrow">Arrange Layer</p>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => props.onArrange("front")}
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-sm border border-border text-[11px] text-espresso hover:bg-soft/60"
              >
                <BringToFront className="h-3.5 w-3.5" aria-hidden="true" />
                To Front
              </button>
              <button
                type="button"
                onClick={() => props.onArrange("back")}
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-sm border border-border text-[11px] text-espresso hover:bg-soft/60"
              >
                <SendToBack className="h-3.5 w-3.5" aria-hidden="true" />
                To Back
              </button>
              <button
                type="button"
                onClick={() => props.onArrange("forward")}
                className="h-8 rounded-sm border border-border text-[11px] text-warm-grey hover:bg-soft/60 hover:text-espresso"
              >
                Bring Forward
              </button>
              <button
                type="button"
                onClick={() => props.onArrange("backward")}
                className="h-8 rounded-sm border border-border text-[11px] text-warm-grey hover:bg-soft/60 hover:text-espresso"
              >
                Send Backward
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* PRODUCT OVERVIEW WHEN NOTHING SELECTED */
        <div className="space-y-5">
          <div className="border-b border-border pb-3">
            <p className="wyd-eyebrow">Selected Base</p>
            <h2 className="mt-1 font-serif text-2xl font-medium text-espresso">
              {product.name}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-warm-grey">
              {product.description}
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-warm-grey">Material</span>
              <span className="font-medium text-espresso">{product.material}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-warm-grey">Active View</span>
              <span className="font-medium text-espresso">{activeView.label}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-warm-grey">Print Area</span>
              <span className="font-medium text-espresso">
                {activeView.printZone.dimensionsLabel}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-warm-grey">Colorway</span>
              <span className="inline-flex items-center gap-1.5 font-medium text-espresso">
                <span
                  className="inline-block h-3.5 w-3.5 rounded-full border border-espresso/20"
                  style={{ backgroundColor: props.selectedColorHex }}
                  aria-hidden="true"
                />
                {props.selectedColorLabel}
              </span>
            </div>
          </div>

          {product.sizes?.length ? (
            <div className="border-t border-border pt-4">
              <p className="wyd-eyebrow mb-2">Size</p>
              <div className="flex flex-wrap gap-1.5">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => props.onSelectSize(sz)}
                    className={cn(
                      "min-w-10 rounded-sm border px-2.5 py-1.5 text-xs font-medium transition-colors",
                      props.selectedSize === sz
                        ? "border-espresso bg-espresso text-ivory"
                        : "border-border bg-ivory/60 text-espresso hover:border-espresso/40",
                    )}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="rounded-md border border-border bg-ivory/70 p-4">
            <p className="wyd-eyebrow mb-2">Pricing Breakdown</p>
            <dl className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <dt className="text-warm-grey">Base {product.name}</dt>
                <dd className="text-espresso">{formatPriceINR(product.basePrice)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-warm-grey">Studio Customization</dt>
                <dd className="text-espresso">{formatPriceINR(product.customizationFee)}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-sm font-semibold">
                <dt className="text-espresso">Total</dt>
                <dd className="text-espresso">{formatPriceINR(totalPrice)}</dd>
              </div>
            </dl>
          </div>

          {props.savedDesigns.length > 0 ? (
            <div className="border-t border-border pt-4">
              <p className="wyd-eyebrow mb-2">Recent Saved Designs</p>
              <ul className="space-y-1.5">
                {props.savedDesigns.slice(0, 4).map((d) => (
                  <li key={d.id}>
                    <button
                      type="button"
                      onClick={() => props.onReopenDesign(d)}
                      className="flex w-full items-center gap-2.5 rounded-sm border border-border bg-ivory/50 px-2.5 py-2 text-left transition-colors hover:border-sand"
                    >
                      <PenTool className="h-3.5 w-3.5 shrink-0 text-sand" aria-hidden="true" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-medium text-espresso">
                          {d.title}
                        </span>
                        <span className="block text-[10px] text-warm-grey">
                          {d.productName} · {d.colorLabel}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      )}
    </aside>
  );
}
