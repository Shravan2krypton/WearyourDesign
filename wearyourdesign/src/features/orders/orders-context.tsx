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

import { useAuth } from "@/features/auth/auth-context";
import type { Address, Order, OrderItem } from "@/types";

/**
 * Order store backed by Neon PostgreSQL via /api/orders. Customers see their
 * own orders; employee/admin sessions also receive the full order list
 * (scope=all is enforced server-side by role).
 */

interface OrdersContextValue {
  /** Orders for the signed-in user (staff additionally get all orders). */
  placedOrders: Order[];
  allOrders: Order[];
  hydrated: boolean;
  placeOrder: (input: {
    items: (OrderItem & {
      size?: string;
      colorHex?: string;
      colorLabel?: string;
      customizationFee?: number;
      designPreview?: string;
    })[];
    address: Address;
  }) => Promise<Order>;
}

const OrdersContext = createContext<OrdersContextValue | null>(null);

export function useOrders(): OrdersContextValue {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error("useOrders must be used within OrdersProvider");
  return ctx;
}

export function OrdersProvider({ children }: { children: ReactNode }) {
  const { user, hydrated: authHydrated } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const isStaff = user?.role === "admin" || user?.role === "employee";

  const refresh = useCallback(async () => {
    if (!user) {
      setOrders([]);
      setHydrated(true);
      return;
    }
    try {
      const res = await fetch(`/api/orders${isStaff ? "?scope=all" : ""}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as { orders?: Order[] };
        setOrders(data.orders ?? []);
      }
    } catch {
      /* offline — keep previous list */
    } finally {
      setHydrated(true);
    }
  }, [user, isStaff]);

  useEffect(() => {
    if (!authHydrated) return;
    void refresh();
  }, [authHydrated, refresh]);

  const placeOrder = useCallback(
    async (input: {
      items: (OrderItem & {
        size?: string;
        colorHex?: string;
        colorLabel?: string;
        customizationFee?: number;
        designPreview?: string;
      })[];
      address: Address;
    }): Promise<Order> => {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: input.items, address: input.address }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        order?: Order;
        error?: string;
      };
      if (!res.ok || !data.order) {
        throw new Error(data.error ?? "Could not place order");
      }
      await refresh();
      return data.order;
    },
    [refresh],
  );

  const value = useMemo(
    () => ({ placedOrders: orders, allOrders: orders, hydrated, placeOrder }),
    [orders, hydrated, placeOrder],
  );

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
}
