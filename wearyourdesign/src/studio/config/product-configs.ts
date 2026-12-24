import type {
  FabricPreset,
  FabricType,
  GarmentCategoryConfig,
  StudioGarmentCategory,
} from "@/studio/types";
import type { Product } from "@/types";

export const FABRIC_PRESETS: Record<FabricType, FabricPreset> = {
  "pique-knit": {
    id: "pique-knit",
    label: "Pique Knit",
    description: "Breathable honeycomb weave ideal for structured polos.",
    roughness: 0.78,
    metalness: 0.02,
    bumpScale: 0.018,
  },
  jersey: {
    id: "jersey",
    label: "Combed Jersey",
    description: "Smooth 220–260 GSM knit with clean drape for DTG prints.",
    roughness: 0.72,
    metalness: 0.02,
    bumpScale: 0.01,
  },
  interlock: {
    id: "interlock",
    label: "Double Interlock",
    description: "Dense double-knit cotton with a refined matte hand-feel.",
    roughness: 0.68,
    metalness: 0.03,
    bumpScale: 0.008,
  },
  "rib-knit": {
    id: "rib-knit",
    label: "Rib Knit",
    description: "Textured vertical rib ideal for collars, cuffs, and fitted tops.",
    roughness: 0.82,
    metalness: 0.02,
    bumpScale: 0.024,
  },
  oxford: {
    id: "oxford",
    label: "Oxford Weave",
    description: "Crisp basketweave shirting with subtle lustre.",
    roughness: 0.62,
    metalness: 0.04,
    bumpScale: 0.012,
  },
  cotton: {
    id: "cotton",
    label: "Organic Cotton",
    description: "Natural brushed cotton fleece and twill.",
    roughness: 0.8,
    metalness: 0.01,
    bumpScale: 0.014,
  },
  polyester: {
    id: "polyester",
    label: "Technical Poly",
    description: "Lightweight moisture-wicking performance weave.",
    roughness: 0.48,
    metalness: 0.08,
    bumpScale: 0.006,
  },
  denim: {
    id: "denim",
    label: "14oz Selvedge Denim",
    description: "Rigid diagonal twill engineered for outerwear and jeans.",
    roughness: 0.86,
    metalness: 0.02,
    bumpScale: 0.028,
  },
  linen: {
    id: "linen",
    label: "Washed Linen",
    description: "Airy slubbed flax weave with relaxed editorial drape.",
    roughness: 0.84,
    metalness: 0.01,
    bumpScale: 0.022,
  },
  leather: {
    id: "leather",
    label: "Full-Grain Leather",
    description: "Vegetable-tanned hide with warm natural grain.",
    roughness: 0.45,
    metalness: 0.08,
    bumpScale: 0.015,
  },
  "brass-metal": {
    id: "brass-metal",
    label: "Brushed Brass / Hardware",
    description: "Satin metallic finish for zippers, buttons, and jewellery.",
    roughness: 0.28,
    metalness: 0.85,
    bumpScale: 0.004,
  },
};

export const STUDIO_COLOR_PALETTE = [
  { label: "Ivory", hex: "#F6F1E9" },
  { label: "Warm Sand", hex: "#B58B62" },
  { label: "Champagne", hex: "#D5BFA1" },
  { label: "Oatmeal", hex: "#E9DFD0" },
  { label: "Sage Olive", hex: "#6F7863" },
  { label: "Terracotta", hex: "#A86A50" },
  { label: "Slate Indigo", hex: "#4D5F70" },
  { label: "Espresso", hex: "#2A2521" },
  { label: "Graphite", hex: "#282725" },
  { label: "Pure White", hex: "#FFFFFF" },
] as const;

export const GARMENT_CATEGORY_CONFIGS: Record<
  StudioGarmentCategory,
  GarmentCategoryConfig
> = {
  "polo-shirts": {
    id: "polo-shirts",
    label: "Polo Shirts",
    storeCategory: "clothing",
    silhouette: "polo",
    customizationFee: 400,
    supportedFabrics: ["pique-knit", "interlock", "jersey", "cotton"],
    components: [
      { id: "body", label: "Body", defaultColorHex: "#F6F1E9", defaultFabric: "pique-knit", customizable: true },
      { id: "collar", label: "Collar", defaultColorHex: "#E9DFD0", defaultFabric: "rib-knit", customizable: true },
      { id: "placket", label: "Placket", defaultColorHex: "#E9DFD0", defaultFabric: "pique-knit", customizable: true },
      { id: "buttons", label: "Buttons", defaultColorHex: "#B58B62", defaultFabric: "brass-metal", customizable: true },
      { id: "sleeves", label: "Sleeves", defaultColorHex: "#F6F1E9", defaultFabric: "pique-knit", customizable: true },
      { id: "cuffs", label: "Cuffs", defaultColorHex: "#E9DFD0", defaultFabric: "rib-knit", customizable: true },
    ],
    placementZones: [
      { id: "chest", label: "Left Chest", description: "Embroidered crest or monogram", maxWidthCm: 10, maxHeightCm: 10, uvCenter: [0.18, 0.22], uvScale: [0.22, 0.22] },
      { id: "front", label: "Front Center", description: "Full front graphic", maxWidthCm: 26, maxHeightCm: 32, uvCenter: [0, 0.05], uvScale: [0.5, 0.55] },
      { id: "back", label: "Back Yoke", description: "Upper back print area", maxWidthCm: 30, maxHeightCm: 36, uvCenter: [0, 0.1], uvScale: [0.55, 0.58] },
      { id: "left-sleeve", label: "Left Sleeve", description: "Sleeve emblem", maxWidthCm: 8, maxHeightCm: 8, uvCenter: [-0.35, 0.2], uvScale: [0.18, 0.18] },
      { id: "right-sleeve", label: "Right Sleeve", description: "Sleeve emblem", maxWidthCm: 8, maxHeightCm: 8, uvCenter: [0.35, 0.2], uvScale: [0.18, 0.18] },
      { id: "collar", label: "Collar Tip", description: "Subtle collar embroidery", maxWidthCm: 6, maxHeightCm: 3, uvCenter: [0, 0.42], uvScale: [0.16, 0.08] },
    ],
  },
  "t-shirts": {
    id: "t-shirts",
    label: "T-Shirts",
    storeCategory: "clothing",
    silhouette: "tee",
    customizationFee: 350,
    supportedFabrics: ["jersey", "interlock", "cotton", "polyester"],
    components: [
      { id: "body", label: "Body", defaultColorHex: "#F6F1E9", defaultFabric: "jersey", customizable: true },
      { id: "collar", label: "Collar Rib", defaultColorHex: "#E9DFD0", defaultFabric: "rib-knit", customizable: true },
      { id: "left-sleeve", label: "Left Sleeve", defaultColorHex: "#F6F1E9", defaultFabric: "jersey", customizable: true },
      { id: "right-sleeve", label: "Right Sleeve", defaultColorHex: "#F6F1E9", defaultFabric: "jersey", customizable: true },
    ],
    placementZones: [
      { id: "front", label: "Front Chest", description: "Primary front print zone", maxWidthCm: 28, maxHeightCm: 36, uvCenter: [0, 0.06], uvScale: [0.52, 0.58] },
      { id: "back", label: "Back Graphic", description: "Full back artwork zone", maxWidthCm: 32, maxHeightCm: 40, uvCenter: [0, 0.08], uvScale: [0.58, 0.62] },
      { id: "chest", label: "Pocket Crest", description: "Left chest mark", maxWidthCm: 10, maxHeightCm: 10, uvCenter: [0.18, 0.22], uvScale: [0.2, 0.2] },
      { id: "left-sleeve", label: "Left Sleeve", description: "Outer sleeve print", maxWidthCm: 9, maxHeightCm: 9, uvCenter: [-0.36, 0.18], uvScale: [0.18, 0.18] },
      { id: "right-sleeve", label: "Right Sleeve", description: "Outer sleeve print", maxWidthCm: 9, maxHeightCm: 9, uvCenter: [0.36, 0.18], uvScale: [0.18, 0.18] },
    ],
  },
  hoodies: {
    id: "hoodies",
    label: "Hoodies",
    storeCategory: "clothing",
    silhouette: "hoodie",
    customizationFee: 550,
    supportedFabrics: ["cotton", "interlock", "polyester"],
    components: [
      { id: "body", label: "Body", defaultColorHex: "#E9DFD0", defaultFabric: "cotton", customizable: true },
      { id: "hood", label: "Hood", defaultColorHex: "#E9DFD0", defaultFabric: "cotton", customizable: true },
      { id: "drawstrings", label: "Drawstrings", defaultColorHex: "#B58B62", defaultFabric: "cotton", customizable: true },
      { id: "sleeves", label: "Sleeves", defaultColorHex: "#E9DFD0", defaultFabric: "cotton", customizable: true },
      { id: "cuffs", label: "Cuffs & Hem", defaultColorHex: "#D5BFA1", defaultFabric: "rib-knit", customizable: true },
      { id: "pocket", label: "Kangaroo Pocket", defaultColorHex: "#E9DFD0", defaultFabric: "cotton", customizable: true },
    ],
    placementZones: [
      { id: "front", label: "Upper Chest", description: "Above kangaroo pocket", maxWidthCm: 28, maxHeightCm: 22, uvCenter: [0, 0.14], uvScale: [0.48, 0.34] },
      { id: "back", label: "Full Back", description: "Large back graphic canvas", maxWidthCm: 32, maxHeightCm: 38, uvCenter: [0, 0.08], uvScale: [0.56, 0.56] },
      { id: "left-sleeve", label: "Left Sleeve", description: "Forearm graphic strip", maxWidthCm: 8, maxHeightCm: 26, uvCenter: [-0.36, 0], uvScale: [0.16, 0.4] },
      { id: "right-sleeve", label: "Right Sleeve", description: "Forearm graphic strip", maxWidthCm: 8, maxHeightCm: 26, uvCenter: [0.36, 0], uvScale: [0.16, 0.4] },
    ],
  },
  sweatshirts: {
    id: "sweatshirts",
    label: "Sweatshirts",
    storeCategory: "clothing",
    silhouette: "sweatshirt",
    customizationFee: 450,
    supportedFabrics: ["cotton", "interlock", "rib-knit"],
    components: [
      { id: "body", label: "Body", defaultColorHex: "#ECE5DA", defaultFabric: "cotton", customizable: true },
      { id: "collar", label: "Collar & V-Insert", defaultColorHex: "#D8CEBE", defaultFabric: "rib-knit", customizable: true },
      { id: "sleeves", label: "Sleeves", defaultColorHex: "#ECE5DA", defaultFabric: "cotton", customizable: true },
      { id: "cuffs", label: "Cuffs & Waistband", defaultColorHex: "#D8CEBE", defaultFabric: "rib-knit", customizable: true },
    ],
    placementZones: [
      { id: "front", label: "Front Center", description: "Center chest print", maxWidthCm: 28, maxHeightCm: 30, uvCenter: [0, 0.06], uvScale: [0.5, 0.48] },
      { id: "back", label: "Back Canvas", description: "Back print zone", maxWidthCm: 32, maxHeightCm: 36, uvCenter: [0, 0.08], uvScale: [0.54, 0.54] },
      { id: "chest", label: "Left Chest", description: "Small monogram", maxWidthCm: 10, maxHeightCm: 10, uvCenter: [0.18, 0.22], uvScale: [0.2, 0.2] },
    ],
  },
  jackets: {
    id: "jackets",
    label: "Jackets",
    storeCategory: "clothing",
    silhouette: "jacket",
    customizationFee: 650,
    supportedFabrics: ["denim", "cotton", "linen", "leather"],
    components: [
      { id: "body", label: "Body", defaultColorHex: "#4D5F70", defaultFabric: "denim", customizable: true },
      { id: "collar", label: "Collar", defaultColorHex: "#4D5F70", defaultFabric: "denim", customizable: true },
      { id: "sleeves", label: "Sleeves", defaultColorHex: "#4D5F70", defaultFabric: "denim", customizable: true },
      { id: "zipper", label: "Zipper / Placket", defaultColorHex: "#B58B62", defaultFabric: "brass-metal", customizable: true },
      { id: "pockets", label: "Pockets", defaultColorHex: "#4D5F70", defaultFabric: "denim", customizable: true },
      { id: "panels", label: "Back Panels", defaultColorHex: "#4D5F70", defaultFabric: "denim", customizable: true },
    ],
    placementZones: [
      { id: "back", label: "Back Yoke Panel", description: "Primary back patch/embroidery", maxWidthCm: 28, maxHeightCm: 30, uvCenter: [0, 0.1], uvScale: [0.5, 0.48] },
      { id: "front", label: "Left Chest Flap", description: "Above pocket crest", maxWidthCm: 10, maxHeightCm: 8, uvCenter: [0.2, 0.2], uvScale: [0.22, 0.16] },
      { id: "left-sleeve", label: "Left Sleeve", description: "Woven badge area", maxWidthCm: 9, maxHeightCm: 9, uvCenter: [-0.36, 0.18], uvScale: [0.18, 0.18] },
    ],
  },
  "womens-tops": {
    id: "womens-tops",
    label: "Women's Tops",
    storeCategory: "clothing",
    silhouette: "top",
    customizationFee: 420,
    supportedFabrics: ["linen", "oxford", "jersey", "rib-knit"],
    components: [
      { id: "body", label: "Body", defaultColorHex: "#F6F1E9", defaultFabric: "linen", customizable: true },
      { id: "collar", label: "Neckline / Collar", defaultColorHex: "#E9DFD0", defaultFabric: "linen", customizable: true },
      { id: "sleeves", label: "Sleeves", defaultColorHex: "#F6F1E9", defaultFabric: "linen", customizable: true },
      { id: "cuffs", label: "Cuffs / Tie", defaultColorHex: "#B58B62", defaultFabric: "linen", customizable: true },
    ],
    placementZones: [
      { id: "front", label: "Front Bodice", description: "Delicate front embroidery", maxWidthCm: 20, maxHeightCm: 22, uvCenter: [0, 0.08], uvScale: [0.4, 0.4] },
      { id: "back", label: "Upper Back", description: "Back motif zone", maxWidthCm: 22, maxHeightCm: 24, uvCenter: [0, 0.14], uvScale: [0.44, 0.42] },
    ],
  },
  "jeans-trousers": {
    id: "jeans-trousers",
    label: "Jeans & Trousers",
    storeCategory: "clothing",
    silhouette: "trousers",
    customizationFee: 480,
    supportedFabrics: ["denim", "cotton", "linen"],
    components: [
      { id: "waistband", label: "Waistband", defaultColorHex: "#4D5F70", defaultFabric: "denim", customizable: true },
      { id: "legs", label: "Legs", defaultColorHex: "#4D5F70", defaultFabric: "denim", customizable: true },
      { id: "pockets", label: "Pockets", defaultColorHex: "#4D5F70", defaultFabric: "denim", customizable: true },
      { id: "stitching", label: "Contrast Stitching", defaultColorHex: "#B58B62", defaultFabric: "cotton", customizable: true },
      { id: "buttons", label: "Buttons & Rivets", defaultColorHex: "#B58B62", defaultFabric: "brass-metal", customizable: true },
    ],
    placementZones: [
      { id: "front", label: "Left Thigh Panel", description: "Front leg graphic", maxWidthCm: 16, maxHeightCm: 22, uvCenter: [-0.18, 0.05], uvScale: [0.26, 0.36] },
      { id: "back", label: "Rear Pocket", description: "Embossed / embroidered pocket", maxWidthCm: 12, maxHeightCm: 12, uvCenter: [0.18, 0.25], uvScale: [0.2, 0.2] },
    ],
  },
  bags: {
    id: "bags",
    label: "Bags",
    storeCategory: "accessories",
    silhouette: "bag",
    customizationFee: 500,
    supportedFabrics: ["leather", "cotton", "linen"],
    components: [
      { id: "main-body", label: "Main Body", defaultColorHex: "#A97B50", defaultFabric: "leather", customizable: true },
      { id: "handles", label: "Handles", defaultColorHex: "#8C623C", defaultFabric: "leather", customizable: true },
      { id: "straps", label: "Crossbody Strap", defaultColorHex: "#8C623C", defaultFabric: "leather", customizable: true },
      { id: "compartments", label: "Front Compartment", defaultColorHex: "#A97B50", defaultFabric: "leather", customizable: true },
      { id: "hardware", label: "Hardware", defaultColorHex: "#B58B62", defaultFabric: "brass-metal", customizable: true },
    ],
    placementZones: [
      { id: "front", label: "Front Leather Face", description: "Debossed monogram or artwork", maxWidthCm: 20, maxHeightCm: 16, uvCenter: [0, 0], uvScale: [0.46, 0.38] },
      { id: "back", label: "Back Slip Pocket", description: "Back panel detail", maxWidthCm: 15, maxHeightCm: 12, uvCenter: [0, -0.05], uvScale: [0.36, 0.3] },
    ],
  },
  accessories: {
    id: "accessories",
    label: "Accessories",
    storeCategory: "accessories",
    silhouette: "accessory",
    customizationFee: 320,
    supportedFabrics: ["brass-metal", "leather", "cotton", "linen"],
    components: [
      { id: "main-body", label: "Primary Surface", defaultColorHex: "#C9A25E", defaultFabric: "brass-metal", customizable: true },
      { id: "hardware", label: "Clasp / Trim", defaultColorHex: "#B58B62", defaultFabric: "brass-metal", customizable: true },
    ],
    placementZones: [
      { id: "front", label: "Engraving / Emblem Zone", description: "Precision monogram or symbol", maxWidthCm: 6, maxHeightCm: 6, uvCenter: [0, 0], uvScale: [0.35, 0.35] },
    ],
  },
};

export const GARMENT_CATEGORY_LIST = Object.values(GARMENT_CATEGORY_CONFIGS);

/** Infers the matching StudioGarmentCategory for any store catalog Product. */
export function inferGarmentCategory(product: Product): StudioGarmentCategory {
  const hay = `${product.slug} ${product.name}`.toLowerCase();
  if (hay.includes("polo")) return "polo-shirts";
  if (hay.includes("hoodie")) return "hoodies";
  if (hay.includes("sweatshirt") || hay.includes("cardigan")) return "sweatshirts";
  if (hay.includes("jacket") || hay.includes("overshirt")) return "jackets";
  if (hay.includes("dress") || hay.includes("top") || hay.includes("blouse") || hay.includes("shirt")) return "womens-tops";
  if (hay.includes("jean") || hay.includes("trouser") || hay.includes("cargo") || hay.includes("pant")) return "jeans-trousers";
  if (hay.includes("tote") || hay.includes("bag") || hay.includes("backpack")) return "bags";
  if (hay.includes("tee") || hay.includes("t-shirt")) return "t-shirts";
  if (product.category === "accessories" || product.category === "jewellery") return "accessories";
  return "t-shirts";
}
