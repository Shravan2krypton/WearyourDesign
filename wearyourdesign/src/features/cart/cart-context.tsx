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

import { getProductById } from "@/data/products";
import type { CartItem, Product } from "@/types";

export interface CartLine extends CartItem {
  product: Product;
  unitPrice: number;
}

export interface AddCartOptions {
  designId?: string;
  customDesignId?: string;
  designTitle?: string;
  designPreview?: string;
  colorLabel?: string;
  colorHex?: string;
  size?: string;
  customizationFee?: number;
}

interface CartContextValue {
  items: CartLine[];
  count: number;
  subtotal: number;
  addItem: (productId: string, qty?: number, designIdOrOptions?: string | AddCartOptions) => void;
  removeItem: (productId: string, designKey?: string) => void;
  updateQty: (productId: string, qty: number, designKey?: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "wyd-cart";

export function cartLineKey(
  item: Pick<CartItem, "productId" | "designId" | "customDesignId" | "size" | "colorLabel">,
): string {
  return [
    item.productId,
    item.customDesignId ?? item.designId ?? "",
    item.size ?? "",
    item.colorLabel ?? "",
  ].join("::");
}

function legacyMatchKey(productId: string, key?: string): string {
  return `${productId}::${key ?? ""}`;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) setItems(parsed as CartItem[]);
      }
    } catch {
      /* corrupted storage — start fresh */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      } catch {
        const compact = items.map((i) => ({ ...i, designPreview: undefined }));
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
        } catch {
          /* ignore */
        }
      }
    }
  }, [items, hydrated]);

  const addItem = useCallback(
    (productId: string, qty = 1, designIdOrOptions?: string | AddCartOptions) => {
      const opts: AddCartOptions =
        typeof designIdOrOptions === "string"
          ? { designId: designIdOrOptions }
          : (designIdOrOptions ?? {});

      setItems((prev) => {
        const nextItem: CartItem = {
          productId,
          designId: opts.designId,
          customDesignId: opts.customDesignId,
          designTitle: opts.designTitle,
          designPreview: opts.designPreview,
          colorLabel: opts.colorLabel,
          colorHex: opts.colorHex,
          size: opts.size,
          customizationFee: opts.customizationFee,
          qty,
          addedAt: new Date().toISOString(),
        };
        const targetKey = cartLineKey(nextItem);
        const existing = prev.find((item) => cartLineKey(item) === targetKey);
        if (existing) {
          return prev.map((item) =>
            cartLineKey(item) === targetKey
              ? {
                  ...item,
                  qty: Math.min(item.qty + qty, 10),
                  designPreview: opts.designPreview ?? item.designPreview,
                  designTitle: opts.designTitle ?? item.designTitle,
                }
              : item,
          );
        }
        return [...prev, nextItem];
      });
    },
    [],
  );

  const removeItem = useCallback((productId: string, designKey?: string) => {
    setItems((prev) =>
      prev.filter((item) => {
        const k = cartLineKey(item);
        return (
          k !== designKey &&
          legacyMatchKey(item.productId, item.customDesignId ?? item.designId) !==
            legacyMatchKey(productId, designKey)
        );
      }),
    );
  }, []);

  const updateQty = useCallback((productId: string, qty: number, designKey?: string) => {
    const matches = (item: CartItem) =>
      cartLineKey(item) === designKey ||
      legacyMatchKey(item.productId, item.customDesignId ?? item.designId) ===
        legacyMatchKey(productId, designKey);

    setItems((prev) =>
      qty <= 0
        ? prev.filter((item) => !matches(item))
        : prev.map((item) =>
            matches(item) ? { ...item, qty: Math.min(qty, 10) } : item,
          ),
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const lines: CartLine[] = items
      .map((item) => {
        const product = getProductById(item.productId);
        if (!product) return null;
        const unitPrice = product.price + (item.customizationFee ?? 0);
        return { ...item, product, unitPrice };
      })
      .filter((line): line is CartLine => Boolean(line));
    return {
      items: lines,
      count: lines.reduce((sum, line) => sum + line.qty, 0),
      subtotal: lines.reduce((sum, line) => sum + line.qty * line.unitPrice, 0),
      addItem,
      removeItem,
      updateQty,
      clear,
    };
  }, [items, addItem, removeItem, updateQty, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
