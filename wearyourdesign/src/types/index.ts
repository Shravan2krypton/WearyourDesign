import type { ReactNode } from "react";

export interface NavItem {
  label: string;
  href: string;
  description?: string;
}

export interface DesignTokenSwatch {
  name: string;
  role: string;
  hex: string;
  cssVar: string;
  tailwindClass: string;
  onDark?: boolean;
  hasBorder?: boolean;
}

export interface MilestoneItem {
  id: number;
  title: string;
  summary: string;
  status: "complete" | "upcoming";
}

/* ------------------------------------------------------------------ */
/* Catalog types                                                       */
/* ------------------------------------------------------------------ */

export type ProductCategory = "clothing" | "accessories" | "jewellery";

export type ProductBadge = "new" | "bestseller" | "limited" | "customizable";

/**
 * Phase 1 placeholder artwork. Real product photography arrives with the
 * backend/media pipeline; until then every visual uses a documented tonal
 * placeholder so no image URL can ever 404.
 */
export interface ImagePlaceholder {
  /** Optional real artwork path under /public (e.g. "/images/products/x.svg").
   *  When set, components render the image; tone/label remain as fallback. */
  src?: string;
  /** Short caption rendered inside the placeholder, e.g. "Washed cotton overshirt". */
  label: string;
  /** Tailwind gradient classes, kept inside the WYD palette. */
  tone: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  price: number;
  compareAtPrice?: number;
  description: string;
  material: string;
  story?: string;
  badge?: ProductBadge;
  rating?: number;
  reviewCount?: number;
  customizable?: boolean;
  colors?: string[];
  sizes?: string[];
  image: ImagePlaceholder;
  createdAt: string;
  sku?: string;
  stockQuantity?: number;
  isFeatured?: boolean;
}

export interface Category {
  slug: ProductCategory;
  name: string;
  tagline: string;
  description: string;
  image: ImagePlaceholder;
}

/* ------------------------------------------------------------------ */
/* Community / Design Studio types                                     */
/* ------------------------------------------------------------------ */

export interface Designer {
  name: string;
  handle: string;
}

export interface CommunityDesign {
  id: string;
  title: string;
  designer: Designer;
  category: ProductCategory;
  image: ImagePlaceholder;
  likes: number;
  remixes: number;
  createdAt: string;
}

export interface DesignOption {
  id: string;
  label: string;
  value: string;
  tone: string;
}

/* ------------------------------------------------------------------ */
/* Customer / commerce types                                           */
/* ------------------------------------------------------------------ */

export type UserRole = "customer" | "employee" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  image?: string;
}

export interface Address {
  id: string;
  label: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
}

export interface CartItem {
  productId: string;
  designId?: string;
  /** Optional saved custom Studio design ID for reopening & editing. */
  customDesignId?: string;
  designTitle?: string;
  /** Data URL thumbnail preview of the customized piece. */
  designPreview?: string;
  colorLabel?: string;
  colorHex?: string;
  size?: string;
  customizationFee?: number;
  qty: number;
  addedAt: string;
}

export type OrderStatus =
  | "placed"
  | "confirmed"
  | "manufacturing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  productId: string;
  name: string;
  unitPrice: number;
  qty: number;
  designId?: string;
  designTitle?: string;
}

export interface Order {
  id: string;
  number: string;
  placedAt: string;
  status: OrderStatus;
  items: OrderItem[];
  total: number;
  address: Address;
}

/* ------------------------------------------------------------------ */
/* Dashboard types                                                     */
/* ------------------------------------------------------------------ */

export interface StatCardData {
  label: string;
  value: string;
  hint?: string;
}

export interface TableColumn<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
}

/* ------------------------------------------------------------------ */
/* Future backend conventions (Phase 2+)                               */
/* ------------------------------------------------------------------ */

/**
 * Standard envelope every future API response should follow, so UI code can
 * be migrated from mock data to fetch calls without reshaping components.
 */
export interface ApiResponse<T> {
  data: T;
  error?: { code: string; message: string };
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
}
