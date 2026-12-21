import { ASSETS } from "@/config/assets";
import type { Category, Product, ProductCategory } from "@/types";

/**
 * WearYourDesign (WYD) curated catalog.
 * Every image path is sourced from the centralized ASSETS manifest so there
 * are no broken or unused asset references.
 */
export const categories: Category[] = [
  {
    slug: "clothing",
    name: "Clothing",
    tagline: "Ready-to-wear, made personal",
    description:
      "Relaxed silhouettes in natural fibres — every piece cut to move with you and ready for the Design Studio.",
    image: {
      src: ASSETS.categories.clothing,
      label: "The Atelier Jacket & Essentials",
      tone: "from-[#d8c3a5] to-[#a98a63]",
    },
  },
  {
    slug: "accessories",
    name: "Accessories",
    tagline: "The finishing detail",
    description:
      "Totes, belts, watches, caps and leather goods chosen to layer into any WYD look — small pieces, lasting craft.",
    image: {
      src: ASSETS.categories.accessories,
      label: "Structured Leather Accessories",
      tone: "from-[#cbb89e] to-[#8f7a5c]",
    },
  },
  {
    slug: "jewellery",
    name: "Jewellery",
    tagline: "Wear your story, literally",
    description:
      "Hand-finished metals and stones — minimalist pieces designed to be stacked, layered and personalised.",
    image: {
      src: ASSETS.categories.jewellery,
      label: "Sculpted Brass Jewellery",
      tone: "from-[#e0d4bd] to-[#b58b62]",
    },
  },
];

export const categoryBySlug = new Map(
  categories.map((category) => [category.slug, category]),
);

export const products: Product[] = [
  /* ------------------------------ Clothing ------------------------------ */
  {
    id: "p-overshirt",
    slug: "the-loom-overshirt",
    name: "The Loom Overshirt",
    category: "clothing",
    price: 3290,
    compareAtPrice: 3890,
    description:
      "A relaxed overshirt in washed cotton and linen with visible topstitching, corozo buttons and a softly structured collar. Cut generously through the body for easy layering.",
    material: "Washed cotton and linen",
    story:
      "Pattern-cut in our Jaipur atelier, the Loom Overshirt was developed with slow-fashion weaver collectives along the Chambal river.",
    badge: "bestseller",
    rating: 4.8,
    reviewCount: 214,
    customizable: true,
    colors: ["Sand", "Olive", "Ink"],
    sizes: ["XS", "S", "M", "L", "XL"],
    image: { src: ASSETS.products.clothing.overshirt, label: "Washed cotton overshirt", tone: "from-[#d9c6a8] to-[#a5824f]" },
    createdAt: "2025-11-02",
  },
  {
    id: "p-graphic-tee",
    slug: "the-blank-canvas-tee",
    name: "The Blank Canvas Tee",
    category: "clothing",
    price: 1490,
    description:
      "The perfect blank: 220 GSM combed cotton with a boxy cut and pre-shrunk finish. Built to carry your own prints in the Design Studio.",
    material: "Combed ring-spun cotton",
    badge: "customizable",
    rating: 4.7,
    reviewCount: 312,
    customizable: true,
    colors: ["Ivory", "White", "Espresso"],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    image: { src: ASSETS.products.clothing.tshirtFront, label: "Boxy combed-cotton tee", tone: "from-[#e8dfcf] to-[#c4b291]" },
    createdAt: "2025-09-25",
  },
  {
    id: "p-oversized-tee",
    slug: "the-atelier-oversized-tee",
    name: "The Atelier Oversized Tee",
    category: "clothing",
    price: 1890,
    description:
      "Dropped-shoulder 260 GSM heavyweight jersey with generous front and back canvases engineered for expressive streetwear typography and art.",
    material: "260 GSM organic cotton",
    badge: "customizable",
    rating: 4.9,
    reviewCount: 164,
    customizable: true,
    colors: ["Oatmeal", "Warm Sand", "Charcoal"],
    sizes: ["S", "M", "L", "XL", "XXL"],
    image: { src: ASSETS.products.clothing.oversizedTshirtFront, label: "Heavyweight oversized tee", tone: "from-[#e9dfd0] to-[#c8b397]" },
    createdAt: "2025-12-12",
  },
  {
    id: "p-studio-hoodie",
    slug: "the-atelier-hoodie",
    name: "The Atelier Hoodie",
    category: "clothing",
    price: 3690,
    description:
      "Heavyweight 400 GSM brushed French terry hoodie with brass-tipped drawcords, kangaroo pocket, and double-layered hood built for back-panel prints.",
    material: "400 GSM French terry",
    badge: "customizable",
    rating: 4.9,
    reviewCount: 192,
    customizable: true,
    colors: ["Oatmeal", "Sage Olive", "Espresso"],
    sizes: ["S", "M", "L", "XL", "XXL"],
    image: { src: ASSETS.products.clothing.hoodieFront, label: "Brushed French terry hoodie", tone: "from-[#e5ddd0] to-[#b5a38e]" },
    createdAt: "2025-12-06",
  },
  {
    id: "p-studio-sweatshirt",
    slug: "the-atelier-sweatshirt",
    name: "The Atelier Sweatshirt",
    category: "clothing",
    price: 2990,
    description:
      "Clean crewneck sweatshirt in loop-back organic cotton featuring raglan shoulders, classic V-insert collar, and reinforced ribbed cuffs.",
    material: "360 GSM loop-back cotton",
    badge: "new",
    rating: 4.8,
    reviewCount: 108,
    customizable: true,
    colors: ["Ivory", "Warm Sand", "Charcoal"],
    sizes: ["XS", "S", "M", "L", "XL"],
    image: { src: ASSETS.products.clothing.sweatshirtFront, label: "Loop-back crewneck sweatshirt", tone: "from-[#ece5da] to-[#c5b8a4]" },
    createdAt: "2025-12-03",
  },
  {
    id: "p-denim-jacket",
    slug: "the-second-skin-denim-jacket",
    name: "The Second Skin Denim Jacket",
    category: "clothing",
    price: 4990,
    compareAtPrice: 5990,
    description:
      "A rigid mid-wash denim jacket with a cropped, boxy fit, copper hardware and chain-stitched hems that soften beautifully with wear.",
    material: "14oz organic denim",
    badge: "customizable",
    rating: 4.5,
    reviewCount: 178,
    customizable: true,
    colors: ["Mid Wash", "Raw", "Charcoal"],
    sizes: ["XS", "S", "M", "L", "XL"],
    image: { src: ASSETS.products.clothing.jacketFront, label: "Rigid organic denim jacket", tone: "from-[#c9bba2] to-[#7d7260]" },
    createdAt: "2025-08-14",
  },
  {
    id: "p-poplin-shirt",
    slug: "the-architect-shirt",
    name: "The Architect Shirt",
    category: "clothing",
    price: 2690,
    description:
      "Crisp organic cotton poplin shirt with a relaxed boxy drape, mother-of-pearl buttons, and tailored patch chest pocket.",
    material: "Organic cotton poplin",
    badge: "new",
    rating: 4.7,
    reviewCount: 93,
    colors: ["Ivory", "Warm Sand", "Slate Blue"],
    sizes: ["XS", "S", "M", "L", "XL"],
    image: { src: ASSETS.products.clothing.shirt, label: "Tailored poplin shirt", tone: "from-[#f3efe8] to-[#cfc5b6]" },
    createdAt: "2025-12-11",
  },
  {
    id: "p-wrap-dress",
    slug: "the-editorial-wrap-dress",
    name: "The Editorial Wrap Dress",
    category: "clothing",
    price: 5490,
    description:
      "A bias-cut wrap dress in breathable mulberry silk with mother-of-pearl closures. Falls gracefully at the knee with a self-tie waist.",
    material: "Mulberry silk",
    badge: "new",
    rating: 4.9,
    reviewCount: 87,
    colors: ["Ivory", "Espresso", "Terracotta"],
    sizes: ["XS", "S", "M", "L"],
    image: { src: ASSETS.products.clothing.wrapDress, label: "Bias-cut silk wrap dress", tone: "from-[#e3d7c3] to-[#b9a183]" },
    createdAt: "2025-12-10",
  },
  {
    id: "p-knit-cardigan",
    slug: "the-soft-architecture-cardigan",
    name: "The Soft Architecture Cardigan",
    category: "clothing",
    price: 4290,
    description:
      "An oversized cardigan knitted from a recycled wool blend with dropped shoulders, patch pockets and corozo buttons. Substantial without the weight.",
    material: "Recycled wool blend",
    badge: "limited",
    rating: 4.8,
    reviewCount: 96,
    colors: ["Oat", "Moss", "Espresso"],
    sizes: ["S", "M", "L", "XL"],
    image: { src: ASSETS.products.clothing.cardigan, label: "Oversized recycled knit cardigan", tone: "from-[#ddd2bc] to-[#9c8b6e]" },
    createdAt: "2025-11-21",
  },
  {
    id: "p-selvedge-jeans",
    slug: "the-straight-selvedge-jeans",
    name: "The Straight Selvedge Jeans",
    category: "clothing",
    price: 3890,
    description:
      "Relaxed straight-leg jeans in 13.5oz organic cotton indigo denim with warm copper rivets and contrast chain-stitch hems.",
    material: "13.5oz selvedge denim",
    rating: 4.7,
    reviewCount: 121,
    colors: ["Mid Indigo", "Raw Wash"],
    sizes: ["28", "30", "32", "34", "36"],
    image: { src: ASSETS.products.clothing.jeans, label: "Straight selvedge denim jeans", tone: "from-[#c9bba2] to-[#5a6e82]" },
    createdAt: "2025-10-29",
  },
  {
    id: "p-cargo-trousers",
    slug: "the-field-cargo-trousers",
    name: "The Field Cargo Trousers",
    category: "clothing",
    price: 2790,
    description:
      "Utility trousers in heavyweight organic cotton twill with six pockets, an adjustable waistband and a tapered leg that works from studio to street.",
    material: "Organic cotton twill",
    rating: 4.6,
    reviewCount: 143,
    colors: ["Stone", "Charcoal", "Olive"],
    sizes: ["28", "30", "32", "34", "36"],
    image: { src: ASSETS.products.clothing.trousers, label: "Heavyweight cargo twill trousers", tone: "from-[#cfc4ae] to-[#8d8268]" },
    createdAt: "2025-10-18",
  },

  /* ---------------------------- Accessories ---------------------------- */
  {
    id: "p-nomad-tote",
    slug: "the-nomad-tote",
    name: "The Nomad Tote",
    category: "accessories",
    price: 3490,
    description:
      "A structured tote in full-grain vegetable-tanned leather with a suede-lined interior, magnetic closure and room for a 14-inch laptop.",
    material: "Full-grain leather",
    badge: "bestseller",
    rating: 4.9,
    reviewCount: 267,
    customizable: true,
    colors: ["Cognac Tan", "Espresso", "Noir"],
    image: { src: ASSETS.products.accessories.handbag, label: "Structured leather tote handbag", tone: "from-[#d3bf9e] to-[#96714a]" },
    createdAt: "2025-10-05",
  },
  {
    id: "p-silk-scarf",
    slug: "the-drape-silk-scarf",
    name: "The Drape Silk Scarf",
    category: "accessories",
    price: 1890,
    description:
      "A generous 90cm silk twill scarf with hand-rolled edges and an original WYD archive print. Wear it, tie it, or frame it.",
    material: "Sandwashed silk twill",
    badge: "new",
    rating: 4.7,
    reviewCount: 74,
    colors: ["Archive Print", "Solid Sand", "Ink"],
    image: { src: ASSETS.products.accessories.scarf, label: "Hand-rolled silk scarf", tone: "from-[#e4d8c2] to-[#b3915f]" },
    createdAt: "2025-12-05",
  },
  {
    id: "p-craft-belt",
    slug: "the-craft-belt",
    name: "The Craft Belt",
    category: "accessories",
    price: 1290,
    description:
      "A 3.5cm belt in bridle leather with a solid brass buckle. Patinas to a rich honey tone with everyday wear and accepts monogram embossing.",
    material: "English bridle leather",
    badge: "customizable",
    rating: 4.6,
    reviewCount: 132,
    customizable: true,
    colors: ["Cognac Tan", "Espresso", "Noir"],
    sizes: ["28", "30", "32", "34", "36"],
    image: { src: ASSETS.products.accessories.belt, label: "Bridle leather belt", tone: "from-[#cbb694] to-[#8a6a42]" },
    createdAt: "2025-07-30",
  },
  {
    id: "p-studio-cap",
    slug: "the-atelier-cap",
    name: "The Atelier Cap",
    category: "accessories",
    price: 1190,
    description:
      "Unstructured six-panel dad cap in brushed organic twill with antique brass clasp — made for custom raised embroidery.",
    material: "Organic cotton twill",
    badge: "customizable",
    rating: 4.8,
    reviewCount: 84,
    customizable: true,
    colors: ["Oatmeal", "Olive", "Charcoal"],
    image: { src: ASSETS.products.accessories.cap, label: "Embroiderable twill cap", tone: "from-[#e2d8c7] to-[#b5a38e]" },
    createdAt: "2025-12-09",
  },
  {
    id: "p-studio-wallet",
    slug: "the-atelier-wallet",
    name: "The Atelier Wallet",
    category: "accessories",
    price: 1690,
    description:
      "Slim full-grain calfskin bifold wallet crafted for everyday durability and personalized gold-foil or blind-deboss initials.",
    material: "Full-grain calfskin",
    badge: "customizable",
    rating: 4.7,
    reviewCount: 112,
    customizable: true,
    colors: ["Espresso Hide", "Cognac Tan", "Noir"],
    image: { src: ASSETS.products.accessories.wallet, label: "Monogrammable leather wallet", tone: "from-[#c9b7a2] to-[#5e4d3f]" },
    createdAt: "2025-11-18",
  },
  {
    id: "p-tortoise-sunglasses",
    slug: "the-sol-sunglasses",
    name: "The Sol Sunglasses",
    category: "accessories",
    price: 2890,
    description:
      "Hand-polished Italian acetate frames in warm tortoiseshell with UV400 tinted lenses and brushed brass temple pins.",
    material: "Italian cellulose acetate",
    badge: "new",
    rating: 4.8,
    reviewCount: 68,
    colors: ["Tortoiseshell", "Espresso"],
    image: { src: ASSETS.products.accessories.sunglasses, label: "Tortoiseshell acetate sunglasses", tone: "from-[#d8c3a5] to-[#6f5943]" },
    createdAt: "2025-12-02",
  },
  {
    id: "p-atelier-watch",
    slug: "the-meridian-watch",
    name: "The Meridian Watch",
    category: "accessories",
    price: 6890,
    description:
      "Minimalist brushed-brass timepiece featuring a warm ivory enamel dial, sapphire crystal, and vegetable-tanned leather strap.",
    material: "Brushed brass & leather",
    badge: "limited",
    rating: 4.9,
    reviewCount: 54,
    colors: ["Brass / Tan", "Brass / Espresso"],
    image: { src: ASSETS.products.accessories.watch, label: "Minimalist brushed-brass watch", tone: "from-[#e6dac4] to-[#a98456]" },
    createdAt: "2025-11-29",
  },
  {
    id: "p-leather-bracelet",
    slug: "the-woven-brass-bracelet",
    name: "The Sculpted Cuff Bracelet",
    category: "accessories",
    price: 2290,
    description:
      "Everyday architectural open cuff combining warm satin-finish brass with soft beveled edges for effortless stacking.",
    material: "Satin brushed brass",
    rating: 4.7,
    reviewCount: 61,
    colors: ["Brushed Brass", "Sterling Silver"],
    image: { src: ASSETS.products.accessories.bracelet, label: "Architectural open cuff bracelet", tone: "from-[#e4d5ba] to-[#b58b62]" },
    createdAt: "2025-10-22",
  },

  /* ------------------------------ Jewellery ----------------------------- */
  {
    id: "p-solstice-pendant",
    slug: "the-solstice-pendant",
    name: "The Solstice Pendant",
    category: "jewellery",
    price: 4290,
    description:
      "A hand-finished brass pendant with a warm patina, suspended from a fine curb chain. Designed to catch low evening light and carry custom engraving.",
    material: "Brass with stone-wash patina",
    badge: "bestseller",
    rating: 4.9,
    reviewCount: 203,
    customizable: true,
    colors: ["Brushed Brass", "Sterling Silver"],
    image: { src: ASSETS.products.jewellery.pendant, label: "Patinated brass pendant", tone: "from-[#e8d5ae] to-[#b58b62]" },
    createdAt: "2025-09-12",
  },
  {
    id: "p-terra-hoops",
    slug: "the-terra-hoops",
    name: "The Terra Hoops",
    category: "jewellery",
    price: 2490,
    description:
      "Chunky hammered hoops in recycled sterling silver with a matte gold finish. Lightweight enough for all-day wear, bold enough to notice.",
    material: "Recycled sterling silver",
    badge: "new",
    rating: 4.8,
    reviewCount: 118,
    colors: ["Gold Plate", "Sterling Silver"],
    image: { src: ASSETS.products.jewellery.earrings, label: "Hammered recycled hoop earrings", tone: "from-[#ddd0b8] to-[#a98f63]" },
    createdAt: "2025-11-28",
  },
  {
    id: "p-layered-chains",
    slug: "the-layered-chain-set",
    name: "The Layered Chain Set",
    category: "jewellery",
    price: 3190,
    compareAtPrice: 3790,
    description:
      "Three graduated curb chains in 14k gold-fill with a flat engravable medallion disc. Designed to be worn together or separately.",
    material: "14k gold-fill",
    badge: "customizable",
    rating: 4.7,
    reviewCount: 156,
    customizable: true,
    colors: ["Champagne Gold", "Rose Gold"],
    image: { src: ASSETS.products.jewellery.necklace, label: "Graduated gold chain necklace", tone: "from-[#e9dcbe] to-[#c2a062]" },
    createdAt: "2025-08-02",
  },
  {
    id: "p-signet-ring",
    slug: "the-custom-signet-ring",
    name: "The Custom Signet Ring",
    category: "jewellery",
    price: 5590,
    description:
      "A signet ring cast in solid brass with a flat, engravable face. Send us your monogram or design it digitally in the Studio first.",
    material: "Solid brass",
    badge: "limited",
    rating: 4.9,
    reviewCount: 89,
    customizable: true,
    colors: ["Brushed Brass", "Oxidized Brass"],
    sizes: ["6", "7", "8", "9", "10"],
    image: { src: ASSETS.products.jewellery.ring, label: "Engravable brass signet ring", tone: "from-[#dfd2b2] to-[#9d8252]" },
    createdAt: "2025-12-01",
  },
  {
    id: "p-studio-bracelet",
    slug: "the-atelier-cuff-bracelet",
    name: "The Atelier Cuff Bracelet",
    category: "jewellery",
    price: 2690,
    description:
      "Hand-forged brass cuff bracelet featuring a smooth center disc crafted for bespoke initials, symbols, or significant dates.",
    material: "Hand-forged solid brass",
    badge: "customizable",
    rating: 4.8,
    reviewCount: 77,
    customizable: true,
    colors: ["Brushed Brass", "Sterling Silver", "Rose Gold"],
    image: { src: ASSETS.products.jewellery.bracelet, label: "Engravable cuff bracelet", tone: "from-[#e8d5ae] to-[#b58b62]" },
    createdAt: "2025-12-04",
  },
];

export function productsByCategory(category: ProductCategory): Product[] {
  return products.filter((product) => product.category === category);
}

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}

export function searchProducts(query: string, list: Product[] = products): Product[] {
  const q = query.trim().toLowerCase();
  if (!q) return list;
  return list.filter(
    (product) =>
      product.name.toLowerCase().includes(q) ||
      product.description.toLowerCase().includes(q) ||
      product.material.toLowerCase().includes(q) ||
      categoryBySlug.get(product.category)?.name.toLowerCase().includes(q),
  );
}
