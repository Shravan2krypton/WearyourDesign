"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { sampleOrders } from "@/data/orders";
import type { Address, Order, OrderItem } from "@/types";

/**
 * Phase 1 order store. `sampleOrders` are read-only fixtures; orders placed
 * through /checkout persist in localStorage and merge ahead of samples.
 */

interface OrdersContextValue {
  /** Orders placed in this browser session (newest first). */
  placedOrders: Order[];
  /** placedOrders + sample fixtures, newest first. */
  allOrders: Order[];
  hydrated: boolean;
  placeOrder: (input: { items: OrderItem[]; total: number; address: Address }) => Order;
}

const OrdersContext = createContext<OrdersContextValue | null>(null);
const STORAGE_KEY = "wyd-orders-v1";

export function useOrders(): OrdersContextValue {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error("useOrders must be used within OrdersProvider");
  return ctx;
}

export function OrdersProvider({ children }: { children: ReactNode }) {
  const [placedOrders, setPlacedOrders] = useState<Order[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Order[];
        if (Array.isArray(parsed)) setPlacedOrders(parsed);
      }
    } catch {
      /* corrupted storage */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(placedOrders));
    } catch {
      /* quota — keep in memory */
    }
  }, [placedOrders, hydrated]);

  const placeOrder = useCallback(
    (input: { items: OrderItem[]; total: number; address: Address }): Order => {
      const count = placedOrders.length + sampleOrders.length + 1;
      const order: Order = {
        id: `o-local-${Date.now().toString(36)}`,
        number: `WYD-${1000 + count}`,
        placedAt: new Date().toISOString().slice(0, 10),
        status: "placed",
        items: input.items,
        total: input.total,
        address: input.address,
      };
      setPlacedOrders((prev) => [order, ...prev]);
      return order;
    },
    [placedOrders.length],
  );

  const allOrders = useMemo(
    () => [...placedOrders, ...sampleOrders],
    [placedOrders],
  );

  const value = useMemo(
    () => ({ placedOrders, allOrders, hydrated, placeOrder }),
    [placedOrders, allOrders, hydrated, placeOrder],
  );

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
}
