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
import type { Product } from "@/types";

interface WishlistContextValue {
  ids: string[];
  count: number;
  isSaved: (productId: string) => boolean;
  toggle: (productId: string) => void;
  items: Product[];
}

const WishlistContext = createContext<WishlistContextValue | null>(null);
const STORAGE_KEY = "wyd-wishlist";

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setIds(JSON.parse(raw) as string[]);
    } catch {
      /* corrupted storage — start fresh */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    }
  }, [ids, hydrated]);

  const toggle = useCallback((productId: string) => {
    setIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );
  }, []);

  const isSaved = useCallback((productId: string) => ids.includes(productId), [ids]);

  const items = useMemo(
    () => ids.map((id) => getProductById(id)).filter((p): p is Product => Boolean(p)),
    [ids],
  );

  const value = useMemo(
    () => ({ ids, count: ids.length, isSaved, toggle, items }),
    [ids, isSaved, toggle, items],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
