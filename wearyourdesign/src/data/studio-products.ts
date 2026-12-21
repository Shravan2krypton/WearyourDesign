import { ASSETS } from "@/config/assets";
import type { StudioColorPreset, StudioProduct } from "@/types/studio";

export const TEXTILE_COLORS: StudioColorPreset[] = [
  { id: "ivory", label: "Ivory", hex: "#F3EDE2", blendOpacity: 0.25, material: "cotton" },
  { id: "white", label: "Pure White", hex: "#FFFFFF", blendOpacity: 0.1, material: "cotton" },
  { id: "sand", label: "Warm Sand", hex: "#D5BFA1", blendOpacity: 0.65, material: "cotton" },
  { id: "oat", label: "Oatmeal", hex: "#E4D9C8", blendOpacity: 0.45, material: "cotton" },
  { id: "olive", label: "Sage Olive", hex: "#767D65", blendOpacity: 0.72, material: "cotton" },
  { id: "terracotta", label: "Terracotta", hex: "#A86A50", blendOpacity: 0.74, material: "cotton" },
  { id: "slate", label: "Slate Blue", hex: "#5C6D7E", blendOpacity: 0.74, material: "cotton" },
  { id: "espresso", label: "Espresso", hex: "#352F2B", blendOpacity: 0.85, material: "cotton" },
  { id: "charcoal", label: "Charcoal", hex: "#282725", blendOpacity: 0.88, material: "cotton" },
];

export const LEATHER_COLORS: StudioColorPreset[] = [
  { id: "cognac", label: "Cognac Tan", hex: "#A97B50", blendOpacity: 0.35, material: "leather" },
  { id: "camel", label: "Camel Suede", hex: "#C8A47E", blendOpacity: 0.5, material: "leather" },
  { id: "espresso", label: "Espresso Hide", hex: "#3B312B", blendOpacity: 0.82, material: "leather" },
  { id: "obsidian", label: "Noir", hex: "#1F1E1D", blendOpacity: 0.88, material: "leather" },
  { id: "oxblood", label: "Burgundy", hex: "#643330", blendOpacity: 0.78, material: "leather" },
];

export const METAL_COLORS: StudioColorPreset[] = [
  { id: "brass", label: "Brushed Brass", hex: "#C9A25E", blendOpacity: 0.25, material: "metal" },
  { id: "champagne", label: "Champagne Gold", hex: "#DEC38C", blendOpacity: 0.42, material: "metal" },
  { id: "silver", label: "Sterling Silver", hex: "#C5C7C9", blendOpacity: 0.65, material: "metal" },
  { id: "rose", label: "Rose Gold", hex: "#CFA08C", blendOpacity: 0.55, material: "metal" },
  { id: "blackened", label: "Oxidized Brass", hex: "#47433E", blendOpacity: 0.78, material: "metal" },
];

export const STUDIO_PRODUCTS: StudioProduct[] = [
  /* ----------------------------- CLOTHING ----------------------------- */
  {
    id: "st-tshirt",
    productId: "p-graphic-tee",
    slug: "the-blank-canvas-tee",
    name: "Classic Tee",
    category: "clothing",
    basePrice: 1490,
    customizationFee: 350,
    material: "220 GSM combed cotton",
    description: "Pre-shrunk boxy tee engineered for crisp DTG prints, embroidery, and custom typography.",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    colors: TEXTILE_COLORS,
    tintable: true,
    views: [
      {
        id: "front",
        label: "Front",
        mockupSrc: ASSETS.products.clothing.tshirtFront,
        printZone: { x: 0.30, y: 0.31, width: 0.40, height: 0.42, label: "Front Chest Print", dimensionsLabel: "11 × 14 in" },
      },
      {
        id: "back",
        label: "Back",
        mockupSrc: ASSETS.products.clothing.tshirtBack,
        printZone: { x: 0.29, y: 0.29, width: 0.42, height: 0.44, label: "Back Graphic Print", dimensionsLabel: "12 × 15 in" },
      },
      {
        id: "detail",
        label: "Detail",
        mockupSrc: ASSETS.products.clothing.tshirtDetail,
        printZone: { x: 0.32, y: 0.33, width: 0.36, height: 0.34, label: "Close-Up Zone", dimensionsLabel: "8 × 10 in" },
      },
    ],
  },
  {
    id: "st-oversized-tee",
    productId: "p-oversized-tee",
    slug: "the-atelier-oversized-tee",
    name: "Oversized Tee",
    category: "clothing",
    basePrice: 1890,
    customizationFee: 400,
    material: "260 GSM heavyweight cotton",
    description: "Dropped-shoulder heavyweight streetwear tee with generous front and back print surfaces.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: TEXTILE_COLORS,
    tintable: true,
    views: [
      {
        id: "front",
        label: "Front",
        mockupSrc: ASSETS.products.clothing.oversizedTshirtFront,
        printZone: { x: 0.28, y: 0.30, width: 0.44, height: 0.43, label: "Oversized Front", dimensionsLabel: "12 × 15 in" },
      },
      {
        id: "back",
        label: "Back",
        mockupSrc: ASSETS.products.clothing.oversizedTshirtBack,
        printZone: { x: 0.27, y: 0.28, width: 0.46, height: 0.46, label: "Oversized Back", dimensionsLabel: "13 × 16 in" },
      },
    ],
  },
  {
    id: "st-hoodie",
    productId: "p-studio-hoodie",
    slug: "the-atelier-hoodie",
    name: "Hoodie",
    category: "clothing",
    basePrice: 3690,
    customizationFee: 550,
    material: "400 GSM brushed French terry",
    description: "Structured heavyweight hoodie with brass-tipped drawcords and spacious back canvas.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: TEXTILE_COLORS,
    tintable: true,
    views: [
      {
        id: "front",
        label: "Front",
        mockupSrc: ASSETS.products.clothing.hoodieFront,
        printZone: { x: 0.31, y: 0.32, width: 0.38, height: 0.26, label: "Upper Chest", dimensionsLabel: "11 × 8 in" },
      },
      {
        id: "back",
        label: "Back",
        mockupSrc: ASSETS.products.clothing.hoodieBack,
        printZone: { x: 0.29, y: 0.30, width: 0.42, height: 0.42, label: "Full Back Print", dimensionsLabel: "12 × 14 in" },
      },
    ],
  },
  {
    id: "st-sweatshirt",
    productId: "p-studio-sweatshirt",
    slug: "the-atelier-sweatshirt",
    name: "Sweatshirt",
    category: "clothing",
    basePrice: 2990,
    customizationFee: 450,
    material: "360 GSM loop-back cotton",
    description: "Minimal crewneck sweatshirt with classic V-insert collar and reinforced rib cuffs.",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: TEXTILE_COLORS,
    tintable: true,
    views: [
      {
        id: "front",
        label: "Front",
        mockupSrc: ASSETS.products.clothing.sweatshirtFront,
        printZone: { x: 0.30, y: 0.33, width: 0.40, height: 0.38, label: "Front Center", dimensionsLabel: "11 × 12 in" },
      },
      {
        id: "back",
        label: "Back",
        mockupSrc: ASSETS.products.clothing.sweatshirtBack,
        printZone: { x: 0.29, y: 0.30, width: 0.42, height: 0.42, label: "Back Canvas", dimensionsLabel: "12 × 14 in" },
      },
    ],
  },
  {
    id: "st-jacket",
    productId: "p-denim-jacket",
    slug: "the-second-skin-denim-jacket",
    name: "Jacket",
    category: "clothing",
    basePrice: 4990,
    customizationFee: 650,
    material: "14oz organic denim twill",
    description: "Boxy workwear jacket tailored for back panel prints, chainstitching, and woven patches.",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { id: "indigo", label: "Mid Wash", hex: "#5B6D7E", blendOpacity: 0.2, material: "denim" },
      ...TEXTILE_COLORS.slice(2),
    ],
    tintable: true,
    views: [
      {
        id: "front",
        label: "Front",
        mockupSrc: ASSETS.products.clothing.jacketFront,
        printZone: { x: 0.30, y: 0.48, width: 0.40, height: 0.22, label: "Front Panel", dimensionsLabel: "9 × 6 in" },
      },
      {
        id: "back",
        label: "Back",
        mockupSrc: ASSETS.products.clothing.jacketBack,
        printZone: { x: 0.31, y: 0.38, width: 0.38, height: 0.36, label: "Back Yoke Panel", dimensionsLabel: "11 × 12 in" },
      },
    ],
  },

  /* --------------------------- ACCESSORIES --------------------------- */
  {
    id: "st-handbag",
    productId: "p-nomad-tote",
    slug: "the-nomad-tote",
    name: "Handbag",
    category: "accessories",
    basePrice: 3490,
    customizationFee: 500,
    material: "Full-grain vegetable-tanned leather",
    description: "Structured everyday tote ready for debossed monograms, emblems, or hand-painted motifs.",
    colors: LEATHER_COLORS,
    tintable: true,
    views: [
      {
        id: "front",
        label: "Front",
        mockupSrc: ASSETS.products.accessories.handbag,
        printZone: { x: 0.29, y: 0.48, width: 0.42, height: 0.26, label: "Front Leather Face", dimensionsLabel: "8 × 6 in" },
      },
      {
        id: "back",
        label: "Back",
        mockupSrc: ASSETS.products.accessories.handbagBack,
        printZone: { x: 0.33, y: 0.51, width: 0.34, height: 0.20, label: "Back Slip Pocket", dimensionsLabel: "6 × 4.5 in" },
      },
    ],
  },
  {
    id: "st-belt",
    productId: "p-craft-belt",
    slug: "the-craft-belt",
    name: "Belt",
    category: "accessories",
    basePrice: 1290,
    customizationFee: 250,
    material: "English bridle leather & solid brass",
    description: "Custom laser-etched initials or subtle motif along the exterior leather strap.",
    sizes: ["28", "30", "32", "34", "36", "38"],
    colors: LEATHER_COLORS,
    tintable: true,
    views: [
      {
        id: "front",
        label: "Strap View",
        mockupSrc: ASSETS.products.accessories.belt,
        printZone: { x: 0.30, y: 0.58, width: 0.40, height: 0.12, label: "Strap Monogram Zone", dimensionsLabel: "3 × 0.8 in" },
      },
    ],
  },
  {
    id: "st-cap",
    productId: "p-studio-cap",
    slug: "the-atelier-cap",
    name: "Cap",
    category: "accessories",
    basePrice: 1190,
    customizationFee: 280,
    material: "Brushed organic cotton twill",
    description: "Six-panel unstructured dad cap built for raised embroidery and woven monogram badges.",
    colors: TEXTILE_COLORS,
    tintable: true,
    views: [
      {
        id: "front",
        label: "Front",
        mockupSrc: ASSETS.products.accessories.cap,
        printZone: { x: 0.33, y: 0.35, width: 0.34, height: 0.18, label: "Front Crown", dimensionsLabel: "4.5 × 2.3 in" },
      },
      {
        id: "back",
        label: "Back",
        mockupSrc: ASSETS.products.accessories.capBack,
        printZone: { x: 0.36, y: 0.36, width: 0.28, height: 0.14, label: "Back Arch", dimensionsLabel: "3.5 × 1.5 in" },
      },
    ],
  },
  {
    id: "st-wallet",
    productId: "p-studio-wallet",
    slug: "the-atelier-wallet",
    name: "Wallet",
    category: "accessories",
    basePrice: 1690,
    customizationFee: 300,
    material: "Full-grain Italian calfskin",
    description: "Slim bifold cardholder customized with blind-deboss or gold-foil monogram stamping.",
    colors: LEATHER_COLORS,
    tintable: true,
    views: [
      {
        id: "front",
        label: "Front",
        mockupSrc: ASSETS.products.accessories.wallet,
        printZone: { x: 0.27, y: 0.40, width: 0.46, height: 0.20, label: "Exterior Cover", dimensionsLabel: "3.5 × 2 in" },
      },
      {
        id: "back",
        label: "Back",
        mockupSrc: ASSETS.products.accessories.walletBack,
        printZone: { x: 0.28, y: 0.42, width: 0.44, height: 0.17, label: "Back Slip Face", dimensionsLabel: "3 × 1.6 in" },
      },
    ],
  },

  /* ---------------------------- JEWELLERY ---------------------------- */
  {
    id: "st-ring",
    productId: "p-signet-ring",
    slug: "the-custom-signet-ring",
    name: "Ring",
    category: "jewellery",
    basePrice: 5590,
    customizationFee: 600,
    material: "Solid recycled brass",
    description: "Flat-faced signet ring crafted for custom engraved initials, crests, or minimal glyphs.",
    sizes: ["6", "7", "8", "9", "10"],
    colors: METAL_COLORS,
    tintable: true,
    views: [
      {
        id: "front",
        label: "Face View",
        mockupSrc: ASSETS.products.jewellery.ring,
        printZone: { x: 0.38, y: 0.30, width: 0.24, height: 0.12, label: "Engraving Face", dimensionsLabel: "14 × 10 mm" },
      },
    ],
  },
  {
    id: "st-necklace",
    productId: "p-layered-chains",
    slug: "the-layered-chain-set",
    name: "Necklace",
    category: "jewellery",
    basePrice: 3190,
    customizationFee: 450,
    material: "14k gold-fill medallion & curb chains",
    description: "Graduated necklace with circular coin medallion ready for precision micro-engraving.",
    colors: METAL_COLORS,
    tintable: true,
    views: [
      {
        id: "front",
        label: "Medallion",
        mockupSrc: ASSETS.products.jewellery.necklace,
        printZone: { x: 0.41, y: 0.56, width: 0.18, height: 0.14, label: "Medallion Disc", dimensionsLabel: "18 mm Ø" },
      },
    ],
  },
  {
    id: "st-bracelet",
    productId: "p-studio-bracelet",
    slug: "the-atelier-cuff-bracelet",
    name: "Bracelet",
    category: "jewellery",
    basePrice: 2690,
    customizationFee: 350,
    material: "Hand-forged brass cuff",
    description: "Sculpted open cuff featuring a smooth outer disc and band for initials or coordinates.",
    colors: METAL_COLORS,
    tintable: true,
    views: [
      {
        id: "front",
        label: "Top View",
        mockupSrc: ASSETS.products.jewellery.bracelet,
        printZone: { x: 0.36, y: 0.56, width: 0.28, height: 0.14, label: "Center Charm", dimensionsLabel: "15 mm plate" },
      },
    ],
  },
  {
    id: "st-pendant",
    productId: "p-solstice-pendant",
    slug: "the-solstice-pendant",
    name: "Pendant",
    category: "jewellery",
    basePrice: 4290,
    customizationFee: 500,
    material: "Patinated solid brass",
    description: "Organic pebble pendant tailored for bespoke line-art symbols, dates, or monograms.",
    colors: METAL_COLORS,
    tintable: true,
    views: [
      {
        id: "front",
        label: "Pendant Face",
        mockupSrc: ASSETS.products.jewellery.pendant,
        printZone: { x: 0.40, y: 0.55, width: 0.20, height: 0.18, label: "Pendant Surface", dimensionsLabel: "22 × 18 mm" },
      },
    ],
  },
];

export function getStudioProductById(id: string): StudioProduct | undefined {
  return STUDIO_PRODUCTS.find((p) => p.id === id);
}

export function getStudioProductBySlug(slug: string): StudioProduct | undefined {
  return STUDIO_PRODUCTS.find((p) => p.slug === slug);
}
