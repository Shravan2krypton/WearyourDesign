"use client";

import Image from "next/image";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  Grid,
  Layers,
  LayoutTemplate,
  Lock,
  Palette,
  Shapes,
  Shirt,
  Sparkles,
  Trash2,
  Type,
  Unlock,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";

import { STUDIO_TEMPLATES } from "@/config/studio-templates";
import { STUDIO_PRODUCTS } from "@/data/studio-products";
import {
  renderGraphicSvg,
  STUDIO_GRAPHICS,
  STUDIO_PATTERNS,
} from "@/lib/studio-graphics";
import { cn, formatPriceINR } from "@/lib/utils";
import type { ProductCategory } from "@/types";
import type {
  SavedStudioLayerMeta,
  StudioGraphicAsset,
  StudioPatternAsset,
  StudioProduct,
  StudioTemplateItem,
  StudioToolTab,
} from "@/types/studio";

interface StudioLeftSidebarProps {
  activeTab: StudioToolTab;
  onTabChange: (tab: StudioToolTab) => void;
  selectedProduct: StudioProduct;
  selectedColorHex: string;
  onSelectProduct: (product: StudioProduct) => void;
  onSelectColor: (hex: string, label: string) => void;
  onAddText: (preset: "heading" | "subheading" | "body" | "italic" | "curved") => void;
  onAddShape: (shape: "rect" | "rounded" | "circle" | "triangle" | "diamond" | "line") => void;
  onAddGraphic: (graphic: StudioGraphicAsset) => void;
  onApplyPattern: (pattern: StudioPatternAsset) => void;
  onClearPattern: () => void;
  onUploadFile: (file: File) => void;
  onApplyTemplate: (template: StudioTemplateItem) => void;
  onStartBlank: () => void;
  layers: SavedStudioLayerMeta[];
  selectedLayerId: string | null;
  onSelectLayer: (id: string) => void;
  onRenameLayer: (id: string, name: string) => void;
  onToggleLayerVisibility: (id: string) => void;
  onToggleLayerLock: (id: string) => void;
  onDuplicateLayer: (id: string) => void;
  onDeleteLayer: (id: string) => void;
  onMoveLayer: (id: string, dir: "up" | "down") => void;
}

const TABS: Array<{ id: StudioToolTab; label: string; icon: typeof Shirt }> = [
  { id: "products", label: "Products", icon: Shirt },
  { id: "elements", label: "Elements", icon: Shapes },
  { id: "text", label: "Text", icon: Type },
  { id: "uploads", label: "Uploads", icon: Upload },
  { id: "graphics", label: "Graphics", icon: Sparkles },
  { id: "patterns", label: "Patterns", icon: Grid },
  { id: "colors", label: "Colors", icon: Palette },
  { id: "templates", label: "Templates", icon: LayoutTemplate },
  { id: "layers", label: "Layers", icon: Layers },
];

const EXTRA_SWATCHES = [
  "#F6F1E9", "#FFFFFF", "#E9DFD0", "#D5BFA1", "#B58B62", "#8C623C",
  "#767D65", "#4E5D47", "#5C6D7E", "#3B4A5A", "#A86A50", "#643330",
  "#352F2B", "#282725", "#181716", "#C9A25E",
];

export function StudioLeftSidebar(props: StudioLeftSidebarProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [catFilter, setCatFilter] = useState<ProductCategory>("clothing");
  const [graphicCat, setGraphicCat] = useState<string>("all");
  const [editingLayerId, setEditingLayerId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [uploadError, setUploadError] = useState<string | null>(null);

  const filteredProducts = STUDIO_PRODUCTS.filter((p) => p.category === catFilter);
  const filteredGraphics =
    graphicCat === "all"
      ? STUDIO_GRAPHICS
      : STUDIO_GRAPHICS.filter((g) => g.category === graphicCat);

  const handleFile = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    const allowed = ["image/png", "image/jpeg", "image/jpg", "image/svg+xml"];
    if (!allowed.includes(file.type)) {
      setUploadError("Please upload a PNG, JPG, JPEG, or safe SVG file.");
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setUploadError("Max file size is 6 MB.");
      return;
    }
    setUploadError(null);
    props.onUploadFile(file);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <aside className="flex h-full w-full shrink-0 border-r border-border bg-surface lg:w-[328px]">
      {/* Narrow icon rail */}
      <nav
        aria-label="Studio tools"
        className="flex w-[64px] shrink-0 flex-col gap-0.5 overflow-y-auto border-r border-border bg-ivory/70 p-1.5"
      >
        {TABS.map((tab) => {
          const active = props.activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => props.onTabChange(tab.id)}
              aria-pressed={active}
              className={cn(
                "flex flex-col items-center justify-center gap-1 rounded-sm px-1 py-2.5 text-[10px] font-medium transition-colors",
                active
                  ? "bg-surface text-espresso shadow-subtle ring-1 ring-border"
                  : "text-warm-grey hover:bg-soft/60 hover:text-espresso",
              )}
            >
              <tab.icon className="h-4 w-4" aria-hidden="true" />
              <span className="leading-none">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Active tool drawer */}
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto p-4">
        <h2 className="font-serif text-xl font-medium text-espresso capitalize">
          {props.activeTab}
        </h2>

        {/* PRODUCTS */}
        {props.activeTab === "products" ? (
          <div className="mt-3 space-y-3">
            <div className="grid grid-cols-3 gap-1 rounded-sm border border-border bg-ivory p-0.5">
              {(["clothing", "accessories", "jewellery"] as ProductCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCatFilter(cat)}
                  className={cn(
                    "rounded-sm py-1.5 text-[11px] font-medium capitalize transition-colors",
                    catFilter === cat
                      ? "bg-surface text-espresso shadow-subtle"
                      : "text-warm-grey hover:text-espresso",
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {filteredProducts.map((item) => {
                const selected = item.id === props.selectedProduct.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => props.onSelectProduct(item)}
                    aria-pressed={selected}
                    className={cn(
                      "flex flex-col overflow-hidden rounded-md border text-left transition-all",
                      selected
                        ? "border-sand bg-soft/40 ring-1 ring-sand/40"
                        : "border-border bg-surface hover:border-espresso/40",
                    )}
                  >
                    <div className="relative aspect-[4/5] w-full bg-ivory">
                      <Image
                        src={item.views[0].mockupSrc}
                        alt={item.name}
                        fill
                        sizes="110px"
                        unoptimized
                        className="object-contain p-1.5"
                      />
                    </div>
                    <div className="p-2">
                      <span className="block truncate text-xs font-medium text-espresso">
                        {item.name}
                      </span>
                      <span className="block text-[10px] text-warm-grey">
                        {formatPriceINR(item.basePrice)} · {item.views.length}v
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* ELEMENTS */}
        {props.activeTab === "elements" ? (
          <div className="mt-3 space-y-4">
            <p className="text-xs text-warm-grey">
              Add clean geometric shapes and editorial dividers onto your piece.
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: "rect", label: "Rectangle" },
                  { id: "rounded", label: "Rounded Box" },
                  { id: "circle", label: "Circle" },
                  { id: "triangle", label: "Triangle" },
                  { id: "diamond", label: "Diamond" },
                  { id: "line", label: "Divider Line" },
                ] as const
              ).map((shape) => (
                <button
                  key={shape.id}
                  type="button"
                  onClick={() => props.onAddShape(shape.id)}
                  className="flex h-16 flex-col items-center justify-center gap-1.5 rounded-md border border-border bg-ivory/60 text-xs font-medium text-espresso transition-colors hover:border-sand hover:bg-soft/50"
                >
                  <span
                    className={cn(
                      "block border border-espresso bg-sand/30",
                      shape.id === "rect" && "h-5 w-7",
                      shape.id === "rounded" && "h-5 w-7 rounded-md",
                      shape.id === "circle" && "h-5 w-5 rounded-full",
                      shape.id === "triangle" && "h-0 w-0 border-x-[10px] border-b-[16px] border-x-transparent border-b-espresso bg-transparent border-t-0",
                      shape.id === "diamond" && "h-4 w-4 rotate-45",
                      shape.id === "line" && "h-0.5 w-8 border-0 bg-espresso",
                    )}
                    aria-hidden="true"
                  />
                  <span>{shape.label}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {/* TEXT */}
        {props.activeTab === "text" ? (
          <div className="mt-3 space-y-2.5">
            <p className="text-xs text-warm-grey">
              Add multiple text layers. Customize fonts, spacing, alignment, and curve in the right panel.
            </p>
            <button
              type="button"
              onClick={() => props.onAddText("heading")}
              className="w-full rounded-md border border-border bg-ivory/70 px-4 py-3 text-left font-serif text-2xl font-semibold text-espresso transition-colors hover:border-sand hover:bg-soft/50"
            >
              Add Editorial Heading
            </button>
            <button
              type="button"
              onClick={() => props.onAddText("subheading")}
              className="w-full rounded-md border border-border bg-ivory/70 px-4 py-2.5 text-left font-sans text-sm font-semibold uppercase tracking-[0.16em] text-espresso transition-colors hover:border-sand hover:bg-soft/50"
            >
              Add Subheading
            </button>
            <button
              type="button"
              onClick={() => props.onAddText("italic")}
              className="w-full rounded-md border border-border bg-ivory/70 px-4 py-2.5 text-left font-serif text-xl italic text-sand transition-colors hover:border-sand hover:bg-soft/50"
            >
              Add Script Accent
            </button>
            <button
              type="button"
              onClick={() => props.onAddText("body")}
              className="w-full rounded-md border border-border bg-ivory/70 px-4 py-2.5 text-left font-sans text-xs text-warm-grey transition-colors hover:border-sand hover:bg-soft/50"
            >
              Add clean body caption text
            </button>
            <button
              type="button"
              onClick={() => props.onAddText("curved")}
              className="w-full rounded-md border border-sand/50 bg-sand/10 px-4 py-3 text-left text-xs font-medium text-espresso transition-colors hover:bg-sand/20"
            >
              <span className="block font-serif text-base italic">Add Curved Arc Text</span>
              <span className="block text-[10px] text-warm-grey">Adjustable arch &amp; letter spacing</span>
            </button>
          </div>
        ) : null}

        {/* UPLOADS */}
        {props.activeTab === "uploads" ? (
          <div className="mt-3 space-y-3">
            <p className="text-xs text-warm-grey">
              Upload local PNG, JPG, JPEG, or safe SVG artwork. Everything stays
              100% client-side in your browser.
            </p>
            <input
              ref={fileRef}
              type="file"
              accept=".png,.jpg,.jpeg,.svg,image/png,image/jpeg,image/svg+xml"
              className="sr-only"
              onChange={(e) => handleFile(e.target.files)}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex w-full flex-col items-center justify-center gap-2 rounded-md border border-dashed border-sand bg-ivory/70 px-4 py-8 text-center transition-colors hover:bg-soft/60"
            >
              <Upload className="h-6 w-6 text-sand" aria-hidden="true" />
              <span className="text-xs font-medium text-espresso">
                Click to choose artwork
              </span>
              <span className="text-[10px] text-warm-grey">
                PNG, JPG, JPEG, SVG · up to 6 MB
              </span>
            </button>
            {uploadError ? (
              <p className="rounded-sm border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
                {uploadError}
              </p>
            ) : null}
            <p className="rounded-sm bg-soft/50 p-3 text-[11px] leading-relaxed text-warm-grey">
              Tip: Select an uploaded image on the canvas to flip, crop, adjust
              transparency, or remove light backgrounds.
            </p>
          </div>
        ) : null}

        {/* GRAPHICS */}
        {props.activeTab === "graphics" ? (
          <div className="mt-3 space-y-3">
            <div className="flex flex-wrap gap-1">
              {["all", "editorial", "botanical", "geometric", "streetwear", "symbols", "stickers"].map(
                (c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setGraphicCat(c)}
                    className={cn(
                      "rounded-pill border px-2.5 py-1 text-[10px] font-medium capitalize transition-colors",
                      graphicCat === c
                        ? "border-espresso bg-espresso text-ivory"
                        : "border-border bg-surface text-warm-grey hover:text-espresso",
                    )}
                  >
                    {c}
                  </button>
                ),
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {filteredGraphics.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => props.onAddGraphic(g)}
                  className="group flex flex-col items-center gap-1.5 rounded-md border border-border bg-ivory/70 p-3 transition-colors hover:border-sand hover:bg-soft/50"
                >
                  <div
                    className="h-14 w-14 text-espresso transition-transform group-hover:scale-105"
                    dangerouslySetInnerHTML={{
                      __html: renderGraphicSvg(g.svg, g.defaultFill),
                    }}
                  />
                  <span className="truncate text-[10px] font-medium text-warm-grey">
                    {g.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {/* PATTERNS */}
        {props.activeTab === "patterns" ? (
          <div className="mt-3 space-y-3">
            <p className="text-xs text-warm-grey">
              Fill the printable zone with an archival textile repeat.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {STUDIO_PATTERNS.map((pattern) => (
                <button
                  key={pattern.id}
                  type="button"
                  onClick={() => props.onApplyPattern(pattern)}
                  className="flex flex-col overflow-hidden rounded-md border border-border bg-surface text-left transition-colors hover:border-sand"
                >
                  <div
                    className={cn(
                      "relative h-20 w-full bg-gradient-to-br",
                      pattern.swatchTone,
                    )}
                  >
                    {pattern.style === "image" && pattern.src ? (
                      <Image
                        src={pattern.src}
                        alt={pattern.name}
                        fill
                        sizes="110px"
                        unoptimized
                        className="object-cover"
                      />
                    ) : pattern.svgPattern ? (
                      <div
                        className="h-full w-full"
                        style={{
                          backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(pattern.svgPattern)}")`,
                          backgroundRepeat: "repeat",
                        }}
                      />
                    ) : null}
                  </div>
                  <div className="p-2">
                    <span className="block truncate text-[11px] font-medium text-espresso">
                      {pattern.name}
                    </span>
                  </div>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={props.onClearPattern}
              className="w-full rounded-sm border border-border py-2 text-xs font-medium text-warm-grey transition-colors hover:border-espresso/40 hover:text-espresso"
            >
              Remove Pattern Fill
            </button>
          </div>
        ) : null}

        {/* COLORS */}
        {props.activeTab === "colors" ? (
          <div className="mt-3 space-y-4">
            <div>
              <p className="wyd-eyebrow mb-2">
                {props.selectedProduct.name} Material Presets
              </p>
              <div className="grid grid-cols-3 gap-2">
                {props.selectedProduct.colors.map((c) => {
                  const active =
                    props.selectedColorHex.toLowerCase() === c.hex.toLowerCase();
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => props.onSelectColor(c.hex, c.label)}
                      className={cn(
                        "flex flex-col items-center gap-1 rounded-md border p-2 text-center transition-colors",
                        active ? "border-sand bg-soft/40" : "border-border hover:border-espresso/40",
                      )}
                    >
                      <span
                        className="h-7 w-7 rounded-full border border-espresso/15"
                        style={{ backgroundColor: c.hex }}
                        aria-hidden="true"
                      />
                      <span className="truncate text-[10px] font-medium text-espresso">
                        {c.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <p className="wyd-eyebrow mb-2">Custom Color Picker</p>
              <label className="flex items-center gap-3 rounded-sm border border-border bg-ivory/70 p-2.5">
                <input
                  type="color"
                  value={props.selectedColorHex}
                  onChange={(e) => props.onSelectColor(e.target.value, `Custom (${e.target.value.toUpperCase()})`)}
                  className="h-8 w-10 cursor-pointer rounded-sm border border-border bg-transparent"
                  aria-label="Pick custom product color"
                />
                <span className="font-mono text-xs uppercase text-espresso">
                  {props.selectedColorHex}
                </span>
              </label>
              <div className="mt-3 grid grid-cols-8 gap-1.5">
                {EXTRA_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => props.onSelectColor(hex, hex.toUpperCase())}
                    aria-label={`Apply color ${hex}`}
                    className={cn(
                      "h-6 w-full rounded-sm border transition-transform hover:scale-110",
                      props.selectedColorHex.toLowerCase() === hex.toLowerCase()
                        ? "border-espresso ring-1 ring-sand"
                        : "border-espresso/15",
                    )}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {/* TEMPLATES */}
        {props.activeTab === "templates" ? (
          <div className="mt-3 space-y-2.5">
            <button
              type="button"
              onClick={props.onStartBlank}
              className="w-full rounded-md border border-dashed border-border bg-ivory/60 px-3 py-2.5 text-center text-xs font-medium text-warm-grey transition-colors hover:border-sand hover:text-espresso"
            >
              Start with a Blank Canvas
            </button>
            <div className="space-y-2">
              {STUDIO_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => props.onApplyTemplate(tpl)}
                  className="flex w-full items-center gap-3 rounded-md border border-border bg-surface p-2.5 text-left transition-all hover:border-sand hover:bg-soft/30"
                >
                  <span
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm border border-border font-serif text-sm font-semibold"
                    style={{
                      backgroundColor: tpl.suggestedColor,
                      color: tpl.accentHex,
                    }}
                    aria-hidden="true"
                  >
                    {tpl.name.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold text-espresso">
                      {tpl.name}
                    </span>
                    <span className="block text-[10px] font-medium text-sand">
                      {tpl.category}
                    </span>
                    <span className="block truncate text-[10px] text-warm-grey">
                      {tpl.description}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {/* LAYERS */}
        {props.activeTab === "layers" ? (
          <div className="mt-3 space-y-2">
            {props.layers.length === 0 ? (
              <p className="rounded-md border border-dashed border-border bg-ivory/60 px-4 py-8 text-center text-xs text-warm-grey">
                No layers yet. Add text, shapes, graphics, uploads, or apply a
                template.
              </p>
            ) : (
              props.layers.map((layer, idx) => {
                const selected = layer.id === props.selectedLayerId;
                return (
                  <div
                    key={layer.id}
                    className={cn(
                      "rounded-md border p-2 transition-colors",
                      selected
                        ? "border-sand bg-soft/45"
                        : "border-border bg-surface hover:border-espresso/30",
                    )}
                  >
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => props.onSelectLayer(layer.id)}
                        onDoubleClick={() => {
                          setEditingLayerId(layer.id);
                          setEditingName(layer.name);
                        }}
                        className="min-w-0 flex-1 text-left"
                      >
                        {editingLayerId === layer.id ? (
                          <input
                            type="text"
                            autoFocus
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            onBlur={() => {
                              props.onRenameLayer(layer.id, editingName.trim() || layer.name);
                              setEditingLayerId(null);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                props.onRenameLayer(layer.id, editingName.trim() || layer.name);
                                setEditingLayerId(null);
                              }
                            }}
                            className="w-full rounded-sm border border-sand bg-surface px-1.5 py-0.5 text-xs text-espresso focus:outline-none"
                          />
                        ) : (
                          <>
                            <span className="block truncate text-xs font-medium text-espresso">
                              {layer.name}
                            </span>
                            <span className="block text-[10px] capitalize text-warm-grey">
                              {layer.type}
                            </span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => props.onMoveLayer(layer.id, "up")}
                        disabled={idx === 0}
                        title="Move forward"
                        aria-label="Move layer forward"
                        className="rounded p-1 text-warm-grey hover:bg-soft hover:text-espresso disabled:opacity-30"
                      >
                        <ArrowUp className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => props.onMoveLayer(layer.id, "down")}
                        disabled={idx === props.layers.length - 1}
                        title="Move backward"
                        aria-label="Move layer backward"
                        className="rounded p-1 text-warm-grey hover:bg-soft hover:text-espresso disabled:opacity-30"
                      >
                        <ArrowDown className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-1.5 flex items-center justify-end gap-1 border-t border-border/60 pt-1.5">
                      <button
                        type="button"
                        onClick={() => props.onToggleLayerVisibility(layer.id)}
                        title={layer.visible ? "Hide layer" : "Show layer"}
                        aria-label={layer.visible ? "Hide layer" : "Show layer"}
                        className="rounded p-1 text-warm-grey hover:bg-soft hover:text-espresso"
                      >
                        {layer.visible ? (
                          <Eye className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <EyeOff className="h-3 w-3" aria-hidden="true" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => props.onToggleLayerLock(layer.id)}
                        title={layer.locked ? "Unlock layer" : "Lock layer"}
                        aria-label={layer.locked ? "Unlock layer" : "Lock layer"}
                        className="rounded p-1 text-warm-grey hover:bg-soft hover:text-espresso"
                      >
                        {layer.locked ? (
                          <Lock className="h-3 w-3 text-sand" aria-hidden="true" />
                        ) : (
                          <Unlock className="h-3 w-3" aria-hidden="true" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => props.onDuplicateLayer(layer.id)}
                        title="Duplicate layer"
                        aria-label="Duplicate layer"
                        className="rounded p-1 text-warm-grey hover:bg-soft hover:text-espresso"
                      >
                        <Copy className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => props.onDeleteLayer(layer.id)}
                        title="Delete layer"
                        aria-label="Delete layer"
                        className="rounded p-1 text-warm-grey hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : null}
      </div>
    </aside>
  );
}
