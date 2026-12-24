import type { DesignTokenSwatch, MilestoneItem, NavItem } from "@/types";

export const siteConfig = {
  name: "WearYourDesign",
  shortName: "WYD",
  tagline: "Your Style. Your Creation. Your Wear.",
  description:
    "A premium fashion-tech platform blending editorial clothing, accessories, and jewellery with interactive customization and a creator-led community.",
  locale: "en-IN",
  currency: "INR",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  plannedNav: [
    { label: "Home", href: "/" },
    { label: "Clothing", href: "/#clothing" },
    { label: "Accessories", href: "/#accessories" },
    { label: "Jewellery", href: "/#jewellery" },
    { label: "Design Studio", href: "/design-studio" },
    { label: "Community", href: "/community" },
  ] satisfies NavItem[],
  announcement: {
    text: "✨ Preview Mode: Products currently displayed are sample listings. Our live store is coming soon!",
    href: "",
    linkLabel: "",
  },
  primaryNav: [
    { label: "Home", href: "/" },
    { label: "Clothing", href: "/clothing" },
    { label: "Accessories", href: "/accessories" },
    { label: "Jewellery", href: "/jewellery" },
    { label: "Design Studio", href: "/design-studio" },
    { label: "Community", href: "/community" },
  ] satisfies NavItem[],
  footer: {
    shop: [
      { label: "Clothing", href: "/clothing" },
      { label: "Accessories", href: "/accessories" },
      { label: "Jewellery", href: "/jewellery" },
      { label: "Design Studio", href: "/design-studio" },
      { label: "Community", href: "/community" },
    ] satisfies NavItem[],
    company: [
      { label: "Our Story", href: "/#brand-story" },
      { label: "Sustainability", href: "/#brand-story" },
      { label: "Careers", href: "/employee" },
      { label: "Press", href: "/#newsletter" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms & Conditions", href: "/terms" },
    ] satisfies NavItem[],
    support: [
      { label: "Track Order", href: "/orders" },
      { label: "Shipping & Returns", href: "/#newsletter" },
      { label: "Size Guide", href: "/clothing" },
      { label: "Contact Us", href: "/#newsletter" },
    ] satisfies NavItem[],
  },
  socialLinks: [
    { label: "Instagram", href: "https://instagram.com" },
    { label: "Pinterest", href: "https://pinterest.com" },
    { label: "YouTube", href: "https://youtube.com" },
  ] satisfies NavItem[],
} as const;

export const designTokenSwatches: readonly DesignTokenSwatch[] = [
  {
    name: "Ivory",
    role: "Primary background",
    hex: "#F6F1E9",
    cssVar: "--color-ivory",
    tailwindClass: "bg-ivory",
    hasBorder: true,
  },
  {
    name: "White",
    role: "Secondary background",
    hex: "#FFFFFF",
    cssVar: "--color-surface",
    tailwindClass: "bg-surface",
    hasBorder: true,
  },
  {
    name: "Espresso",
    role: "Primary text",
    hex: "#22201E",
    cssVar: "--color-espresso",
    tailwindClass: "bg-espresso",
    onDark: true,
  },
  {
    name: "Warm Grey",
    role: "Secondary text",
    hex: "#756F68",
    cssVar: "--color-warm-grey",
    tailwindClass: "bg-warm-grey",
    onDark: true,
  },
  {
    name: "Warm Sand",
    role: "Accent",
    hex: "#B58B62",
    cssVar: "--color-sand",
    tailwindClass: "bg-sand",
    onDark: true,
  },
  {
    name: "Soft Surface",
    role: "Elevated panels",
    hex: "#E9DFD0",
    cssVar: "--color-soft",
    tailwindClass: "bg-soft",
    hasBorder: true,
  },
  {
    name: "Border Stone",
    role: "Dividers & borders",
    hex: "#E8E2D9",
    cssVar: "--color-border",
    tailwindClass: "bg-border",
    hasBorder: true,
  },
  {
    name: "Dark Contrast",
    role: "Inverse sections",
    hex: "#282725",
    cssVar: "--color-contrast",
    tailwindClass: "bg-contrast",
    onDark: true,
  },
] as const;

export const phaseOneMilestones: readonly MilestoneItem[] = [
  {
    id: 1,
    title: "Foundation & Design System",
    summary: "Project setup, color tokens, editorial typography, and global layout shell.",
    status: "complete",
  },
  {
    id: 2,
    title: "Navigation & Footer",
    summary: "Announcement bar, sticky header, mobile drawer, and editorial footer.",
    status: "upcoming",
  },
  {
    id: 3,
    title: "Hero & Categories",
    summary: "Editorial hero composition and Clothing, Accessories, and Jewellery cards.",
    status: "upcoming",
  },
  {
    id: 4,
    title: "Featured Products",
    summary: "Reusable product card, INR pricing, badges, wishlist state, and sample catalog.",
    status: "upcoming",
  },
  {
    id: 5,
    title: "Studio, Community & Story",
    summary: "Design Studio promotion, community design cards, brand story, and newsletter UI.",
    status: "upcoming",
  },
  {
    id: 6,
    title: "Polish & Accessibility",
    summary: "Responsive audits, subtle Motion choreography, and final production checks.",
    status: "upcoming",
  },
] as const;
