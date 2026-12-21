import type { Order, User } from "@/types";

/** Phase 1 mock customer — no authentication exists yet. */
export const currentUser: User = {
  id: "u-001",
  name: "Ananya Sharma",
  email: "ananya@example.com",
  role: "customer",
};

export const sampleOrders: Order[] = [
  {
    id: "o-1001",
    number: "WYD-1001",
    placedAt: "2025-12-12",
    status: "manufacturing",
    items: [
      {
        productId: "p-graphic-tee",
        name: "The Blank Canvas Tee",
        unitPrice: 1490,
        qty: 2,
        designId: "d-004",
        designTitle: "Neon Devanagari Tee",
      },
    ],
    total: 2980,
    address: {
      id: "a-1",
      label: "Home",
      line1: "14, 2nd Cross, Indiranagar",
      city: "Bengaluru",
      state: "Karnataka",
      pincode: "560038",
    },
  },
  {
    id: "o-1002",
    number: "WYD-1002",
    placedAt: "2025-11-28",
    status: "shipped",
    items: [
      {
        productId: "p-nomad-tote",
        name: "The Nomad Tote",
        unitPrice: 3490,
        qty: 1,
      },
      {
        productId: "p-drape-silk-scarf",
        name: "The Drape Silk Scarf",
        unitPrice: 1890,
        qty: 1,
      },
    ],
    total: 5380,
    address: {
      id: "a-1",
      label: "Home",
      line1: "14, 2nd Cross, Indiranagar",
      city: "Bengaluru",
      state: "Karnataka",
      pincode: "560038",
    },
  },
  {
    id: "o-1003",
    number: "WYD-1003",
    placedAt: "2025-11-02",
    status: "delivered",
    items: [
      {
        productId: "p-solstice-pendant",
        name: "The Solstice Pendant",
        unitPrice: 4290,
        qty: 1,
      },
    ],
    total: 4290,
    address: {
      id: "a-1",
      label: "Home",
      line1: "14, 2nd Cross, Indiranagar",
      city: "Bengaluru",
      state: "Karnataka",
      pincode: "560038",
    },
  },
];

/* -------- Dashboard mock data (admin / employee) -------- */

export const adminStats = {
  revenue: "₹4,82,300",
  orders: "1,284",
  customers: "3,412",
  designsPendingReview: "17",
};

export const employeeQueue = [
  { id: "WYD-2041", design: "Monsoon Botanicals", designer: "@aarav.stitches", received: "2025-12-18", status: "New" },
  { id: "WYD-2040", design: "Brutalist Chain Set", designer: "@diya.forms", received: "2025-12-18", status: "In review" },
  { id: "WYD-2039", design: "Terra Cotta Signet", designer: "@kabir.metal", received: "2025-12-17", status: "Feasibility check" },
  { id: "WYD-2038", design: "Desert Stripe Scarf", designer: "@rohan.weaves", received: "2025-12-17", status: "Approved" },
  { id: "WYD-2037", design: "Archive Collage Tote", designer: "@priya.archive", received: "2025-12-16", status: "New" },
];
