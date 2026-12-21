import type { StudioGraphicAsset, StudioPatternAsset } from "@/types/studio";

export const STUDIO_GRAPHICS: StudioGraphicAsset[] = [
  {
    id: "sunburst",
    name: "Atelier Sunburst",
    category: "editorial",
    defaultFill: "#B58B62",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <circle cx="60" cy="60" r="18" fill="currentColor"/>
      <g stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
        <line x1="60" y1="8" x2="60" y2="28"/><line x1="60" y1="92" x2="60" y2="112"/>
        <line x1="8" y1="60" x2="28" y2="60"/><line x1="92" y1="60" x2="112" y2="60"/>
        <line x1="23" y1="23" x2="37" y2="37"/><line x1="83" y1="83" x2="97" y2="97"/>
        <line x1="97" y1="23" x2="83" y2="37"/><line x1="37" y1="83" x2="23" y2="97"/>
      </g>
    </svg>`,
  },
  {
    id: "botanical-sprig",
    name: "Monsoon Sprig",
    category: "botanical",
    defaultFill: "#22201E",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160" fill="none">
      <path d="M60 150C58 112 62 72 60 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
      <path d="M60 118C38 112 24 98 20 82C40 82 54 94 60 118Z" fill="currentColor" opacity="0.9"/>
      <path d="M60 98C82 92 96 78 100 62C80 62 66 74 60 98Z" fill="currentColor" opacity="0.9"/>
      <path d="M60 72C40 66 28 52 24 38C42 38 55 50 60 72Z" fill="currentColor" opacity="0.85"/>
      <path d="M60 52C78 46 90 34 94 22C78 22 66 32 60 52Z" fill="currentColor" opacity="0.85"/>
      <circle cx="60" cy="14" r="6" fill="currentColor"/>
    </svg>`,
  },
  {
    id: "arch-frame",
    name: "Jaipur Arch",
    category: "editorial",
    defaultFill: "#22201E",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 150" fill="none">
      <path d="M14 140V60C14 34 34 12 60 12C86 12 106 34 106 60V140H14Z" stroke="currentColor" stroke-width="3.5"/>
      <path d="M26 128V62C26 42 41 25 60 25C79 25 94 42 94 62V128H26Z" stroke="currentColor" stroke-width="1.5"/>
      <circle cx="60" cy="68" r="14" stroke="currentColor" stroke-width="2"/>
    </svg>`,
  },
  {
    id: "four-point-star",
    name: "Editorial Star",
    category: "symbols",
    defaultFill: "#B58B62",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <path d="M60 6C63 40 80 57 114 60C80 63 63 80 60 114C57 80 40 63 6 60C40 57 57 40 60 6Z" fill="currentColor"/>
    </svg>`,
  },
  {
    id: "geo-orbit",
    name: "Celestial Orbit",
    category: "geometric",
    defaultFill: "#22201E",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140" fill="none">
      <circle cx="70" cy="70" r="46" stroke="currentColor" stroke-width="2"/>
      <ellipse cx="70" cy="70" rx="60" ry="22" transform="rotate(-24 70 70)" stroke="currentColor" stroke-width="2"/>
      <ellipse cx="70" cy="70" rx="60" ry="22" transform="rotate(24 70 70)" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 4"/>
      <circle cx="70" cy="70" r="8" fill="currentColor"/>
      <circle cx="114" cy="48" r="4" fill="currentColor"/>
    </svg>`,
  },
  {
    id: "lotus-line",
    name: "Line Lotus",
    category: "botanical",
    defaultFill: "#B58B62",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 110" fill="none">
      <path d="M80 96C80 96 60 68 60 44C60 28 70 14 80 8C90 14 100 28 100 44C100 68 80 96 80 96Z" stroke="currentColor" stroke-width="2.5"/>
      <path d="M80 96C80 96 42 82 32 56C28 46 32 32 42 26C54 32 64 52 80 96Z" stroke="currentColor" stroke-width="2.5"/>
      <path d="M80 96C80 96 118 82 128 56C132 46 128 32 118 26C106 32 96 52 80 96Z" stroke="currentColor" stroke-width="2.5"/>
      <path d="M18 96C34 90 54 90 80 96C106 90 126 90 142 96" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: "globe-wire",
    name: "Street Globe",
    category: "streetwear",
    defaultFill: "#22201E",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <circle cx="60" cy="60" r="48" stroke="currentColor" stroke-width="3"/>
      <ellipse cx="60" cy="60" rx="24" ry="48" stroke="currentColor" stroke-width="2"/>
      <line x1="12" y1="60" x2="108" y2="60" stroke="currentColor" stroke-width="2"/>
      <path d="M19 36C34 42 86 42 101 36" stroke="currentColor" stroke-width="2"/>
      <path d="M19 84C34 78 86 78 101 84" stroke="currentColor" stroke-width="2"/>
    </svg>`,
  },
  {
    id: "checker-ribbon",
    name: "Racing Check",
    category: "streetwear",
    defaultFill: "#22201E",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 40" fill="none">
      <rect x="0" y="0" width="20" height="20" fill="currentColor"/><rect x="40" y="0" width="20" height="20" fill="currentColor"/>
      <rect x="80" y="0" width="20" height="20" fill="currentColor"/><rect x="120" y="0" width="20" height="20" fill="currentColor"/>
      <rect x="20" y="20" width="20" height="20" fill="currentColor"/><rect x="60" y="20" width="20" height="20" fill="currentColor"/>
      <rect x="100" y="20" width="20" height="20" fill="currentColor"/><rect x="140" y="20" width="20" height="20" fill="currentColor"/>
    </svg>`,
  },
  {
    id: "abstract-wave",
    name: "Contour Wave",
    category: "geometric",
    defaultFill: "#22201E",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100" fill="none">
      <path d="M8 22C34 6 58 38 84 22C110 6 132 34 152 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
      <path d="M8 46C34 30 58 62 84 46C110 30 132 58 152 42" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
      <path d="M8 70C34 54 58 86 84 70C110 54 132 82 152 66" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: "vintage-crest",
    name: "Heritage Crest",
    category: "stickers",
    defaultFill: "#22201E",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140" fill="none">
      <path d="M60 10L106 28V66C106 98 84 120 60 132C36 120 14 98 14 66V28L60 10Z" stroke="currentColor" stroke-width="3.5"/>
      <path d="M60 22L94 35V65C94 90 77 108 60 118C43 108 26 90 26 65V35L60 22Z" stroke="currentColor" stroke-width="1.5"/>
      <path d="M60 40L66 56L84 56L70 67L75 84L60 73L45 84L50 67L36 56L54 56L60 40Z" fill="currentColor"/>
    </svg>`,
  },
  {
    id: "crescent-moon",
    name: "Quiet Crescent",
    category: "symbols",
    defaultFill: "#B58B62",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <path d="M78 14C52 16 32 37 32 63C32 90 54 112 81 112C90 112 98 110 105 106C94 112 81 115 68 114C37 111 14 84 17 53C20 28 39 10 64 8C69 8 74 10 78 14Z" fill="currentColor"/>
      <circle cx="84" cy="36" r="4" fill="currentColor"/>
      <circle cx="96" cy="54" r="2.5" fill="currentColor"/>
    </svg>`,
  },
  {
    id: "stamp-badge",
    name: "Edition Seal",
    category: "stickers",
    defaultFill: "#22201E",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <circle cx="60" cy="60" r="50" stroke="currentColor" stroke-width="2.5"/>
      <circle cx="60" cy="60" r="41" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 4"/>
      <path d="M36 60H84" stroke="currentColor" stroke-width="2"/>
      <circle cx="60" cy="40" r="5" fill="currentColor"/>
      <circle cx="60" cy="80" r="5" fill="currentColor"/>
    </svg>`,
  },
];

export function renderGraphicSvg(svg: string, color: string): string {
  return svg.replaceAll("currentColor", color);
}

export const STUDIO_PATTERNS: StudioPatternAsset[] = [
  {
    id: "botanical-tile",
    name: "Monsoon Botanicals",
    style: "image",
    src: "/images/studio/patterns/botanical-pattern.svg",
    description: "Warm ivory & olive archival botanical repeat.",
    swatchTone: "from-[#e6decb] to-[#9aa38a]",
  },
  {
    id: "geometric-tile",
    name: "Champagne Deco",
    style: "image",
    src: "/images/studio/patterns/geometric-pattern.svg",
    description: "Fine sand-gold architectural line repeat.",
    swatchTone: "from-[#f0e6d5] to-[#b58b62]",
  },
  {
    id: "pinstripe",
    name: "Atelier Pinstripe",
    style: "procedural",
    description: "Tailored fine charcoal vertical stripe.",
    swatchTone: "from-[#f6f1e9] to-[#ded5c7]",
    svgPattern: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
      <rect width="24" height="24" fill="#F6F1E9" fill-opacity="0"/>
      <line x1="6" y1="0" x2="6" y2="24" stroke="#22201E" stroke-width="1" stroke-opacity="0.45"/>
      <line x1="18" y1="0" x2="18" y2="24" stroke="#B58B62" stroke-width="0.8" stroke-opacity="0.6"/>
    </svg>`,
  },
  {
    id: "terrazzo-dots",
    name: "Travertine Speckle",
    style: "procedural",
    description: "Minimal organic neutral dot scatter.",
    swatchTone: "from-[#ede5d8] to-[#cbb89e]",
    svgPattern: `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
      <circle cx="8" cy="10" r="2.2" fill="#22201E" fill-opacity="0.35"/>
      <circle cx="28" cy="7" r="1.6" fill="#B58B62" fill-opacity="0.6"/>
      <circle cx="19" cy="24" r="2.6" fill="#756F68" fill-opacity="0.32"/>
      <circle cx="34" cy="30" r="1.8" fill="#22201E" fill-opacity="0.28"/>
      <circle cx="7" cy="33" r="1.4" fill="#B58B62" fill-opacity="0.55"/>
    </svg>`,
  },
  {
    id: "woven-grid",
    name: "Linen Grid",
    style: "procedural",
    description: "Crisp architectural crosshatch grid.",
    swatchTone: "from-[#efe7da] to-[#cfc2ae]",
    svgPattern: `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
      <path d="M28 0H0V28" fill="none" stroke="#22201E" stroke-width="0.9" stroke-opacity="0.25"/>
    </svg>`,
  },
  {
    id: "sand-waves",
    name: "Dune Waves",
    style: "procedural",
    description: "Gentle scalloped champagne wave motif.",
    swatchTone: "from-[#f3ece0] to-[#c7a67d]",
    svgPattern: `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="24" viewBox="0 0 48 24">
      <path d="M0 12C12 2 12 22 24 12C36 2 36 22 48 12" fill="none" stroke="#B58B62" stroke-width="1.6" stroke-opacity="0.7"/>
    </svg>`,
  },
];
