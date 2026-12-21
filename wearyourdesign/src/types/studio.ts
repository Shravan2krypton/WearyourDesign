import type { ProductCategory } from "@/types";

export type StudioViewId = "front" | "back" | "detail";

export interface PrintZone {
  /** Normalized coordinates (0..1) relative to the studio canvas size. */
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  /** Physical dimension label for customer guidance. */
  dimensionsLabel: string;
}

export interface StudioProductView {
  id: StudioViewId;
  label: string;
  mockupSrc: string;
  printZone: PrintZone;
}

export interface StudioColorPreset {
  id: string;
  label: string;
  hex: string;
  /** Multiplier opacity tuned per material so highlights/folds stay natural. */
  blendOpacity?: number;
  /** Whether the surface is metallic (subtle sheen tint) vs matte textile. */
  material?: "cotton" | "fleece" | "denim" | "leather" | "metal" | "linen";
}

export interface StudioProduct {
  id: string;
  productId: string;
  slug: string;
  name: string;
  category: ProductCategory;
  basePrice: number;
  customizationFee: number;
  material: string;
  description: string;
  sizes?: string[];
  colors: StudioColorPreset[];
  views: StudioProductView[];
  /** Whether product supports front/back color multiply overlay cleanly. */
  tintable: boolean;
}

export type StudioToolTab =
  | "products"
  | "elements"
  | "text"
  | "uploads"
  | "graphics"
  | "patterns"
  | "colors"
  | "templates"
  | "layers";

export interface StudioGraphicAsset {
  id: string;
  name: string;
  category: "editorial" | "botanical" | "geometric" | "streetwear" | "symbols" | "stickers";
  svg: string;
  defaultFill: string;
}

export interface StudioPatternAsset {
  id: string;
  name: string;
  style: "image" | "procedural";
  src?: string;
  description: string;
  swatchTone: string;
  svgPattern?: string;
}

export interface StudioTemplateItem {
  id: string;
  name: string;
  category:
    | "Minimal Typography"
    | "Streetwear"
    | "Vintage"
    | "Floral"
    | "Abstract"
    | "Geometric"
    | "Minimal Luxury"
    | "Sportswear"
    | "Artistic Illustration";
  description: string;
  suggestedColor: string;
  accentHex: string;
  /** Declarative template objects positioned relative to the print zone (0..1). */
  objects: Array<
    | {
        kind: "text";
        text: string;
        rx: number;
        ry: number;
        fontSize: number;
        fontFamily: string;
        fontWeight?: "400" | "500" | "600" | "700";
        fontStyle?: "normal" | "italic";
        fill: string;
        charSpacing?: number;
        textAlign?: "left" | "center" | "right";
        angle?: number;
        curved?: boolean;
        curveAmount?: number;
      }
    | {
        kind: "rect" | "circle" | "line";
        rx: number;
        ry: number;
        rw: number;
        rh: number;
        fill?: string;
        stroke?: string;
        strokeWidth?: number;
        opacity?: number;
        angle?: number;
      }
    | {
        kind: "graphic";
        graphicId: string;
        rx: number;
        ry: number;
        rSize: number;
        fill?: string;
        opacity?: number;
        angle?: number;
      }
  >;
}

export interface SavedStudioLayerMeta {
  id: string;
  name: string;
  type: string;
  visible: boolean;
  locked: boolean;
  opacity: number;
}

export interface SavedCustomDesign {
  id: string;
  title: string;
  studioProductId: string;
  productId: string;
  productName: string;
  productSlug: string;
  category: ProductCategory;
  colorHex: string;
  colorLabel: string;
  size?: string;
  basePrice: number;
  customizationFee: number;
  totalPrice: number;
  /** Serialized Fabric.js JSON keyed by view id ("front" | "back" | "detail"). */
  viewData: Partial<Record<StudioViewId, string>>;
  /** Exported preview data URLs (kept separate from editable viewData). */
  previews: Partial<Record<StudioViewId, string>>;
  activeView: StudioViewId;
  hasElementsOutsideZone: boolean;
  updatedAt: string;
}

export interface StudioFontOption {
  id: string;
  label: string;
  family: string;
  style: "serif" | "sans" | "mono" | "display";
}
