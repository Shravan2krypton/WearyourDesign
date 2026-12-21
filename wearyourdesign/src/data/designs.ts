import { ASSETS } from "@/config/assets";
import type { CommunityDesign } from "@/types";

/** Phase 1 sample community designs. */
export const communityDesigns: CommunityDesign[] = [
  {
    id: "d-001",
    title: "Monsoon Botanicals",
    designer: { name: "Aarav Mehta", handle: "@aarav.stitches" },
    category: "clothing",
    image: { src: ASSETS.community.d001, label: "Botanical overshirt print", tone: "from-[#d8c9a8] to-[#8a9a7b]" },
    likes: 842,
    remixes: 37,
    createdAt: "2025-12-08",
  },
  {
    id: "d-002",
    title: "Brutalist Chain Set",
    designer: { name: "Diya Krishnan", handle: "@diya.forms" },
    category: "jewellery",
    image: { src: ASSETS.community.d002, label: "Geometric chain arrangement", tone: "from-[#e6d9c8] to-[#b58b62]" },
    likes: 1204,
    remixes: 52,
    createdAt: "2025-12-04",
  },
  {
    id: "d-003",
    title: "Desert Stripe Scarf",
    designer: { name: "Rohan Iyer", handle: "@rohan.weaves" },
    category: "accessories",
    image: { src: ASSETS.community.d003, label: "Warm striped silk print", tone: "from-[#ecd9b8] to-[#c08a54]" },
    likes: 567,
    remixes: 19,
    createdAt: "2025-11-29",
  },
  {
    id: "d-004",
    title: "Neon Devanagari Tee",
    designer: { name: "Sara Khan", handle: "@sara.makes" },
    category: "clothing",
    image: { src: ASSETS.community.d004, label: "Bold script tee graphic", tone: "from-[#e0cfc0] to-[#b58b62]" },
    likes: 1531,
    remixes: 88,
    createdAt: "2025-11-25",
  },
  {
    id: "d-005",
    title: "Terra Cotta Signet",
    designer: { name: "Kabir Anand", handle: "@kabir.metal" },
    category: "jewellery",
    image: { src: ASSETS.community.d005, label: "Textured signet ring", tone: "from-[#e5cfb0] to-[#a9713f]" },
    likes: 689,
    remixes: 24,
    createdAt: "2025-11-20",
  },
  {
    id: "d-006",
    title: "Archive Collage Tote",
    designer: { name: "Priya Nair", handle: "@priya.archive" },
    category: "accessories",
    image: { src: ASSETS.community.d006, label: "Collage-print leather tote", tone: "from-[#d5c8b4] to-[#96714a]" },
    likes: 923,
    remixes: 41,
    createdAt: "2025-11-15",
  },
];

export function getCommunityDesign(id: string): CommunityDesign | undefined {
  return communityDesigns.find((design) => design.id === id);
}
