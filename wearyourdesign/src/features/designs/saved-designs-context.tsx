"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { useAuth } from "@/features/auth/auth-context";
import type { SavedCustomDesign } from "@/types/studio";

interface SavedDesignsContextValue {
  designs: SavedCustomDesign[];
  hydrated: boolean;
  /** True when the signed-in user's designs are synced to Neon. */
  synced: boolean;
  saveDesign: (design: SavedCustomDesign) => boolean;
  deleteDesign: (id: string) => void;
  getDesignById: (id: string) => SavedCustomDesign | undefined;
}

const STORAGE_KEY = "wyd-saved-designs-v1";
const MAX_SAVED_DESIGNS = 20;

const SavedDesignsContext = createContext<SavedDesignsContextValue | null>(null);

export function useSavedDesigns(): SavedDesignsContextValue {
  const ctx = useContext(SavedDesignsContext);
  if (!ctx) {
    throw new Error("useSavedDesigns must be used within SavedDesignsProvider");
  }
  return ctx;
}

function safePersist(designs: SavedCustomDesign[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(designs));
    return true;
  } catch {
    // Retry without heavy preview blobs on older/tight storage quotas.
    try {
      const compact = designs.map((d) => ({ ...d, previews: {} }));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
      return true;
    } catch {
      return false;
    }
  }
}

export function SavedDesignsProvider({ children }: { children: ReactNode }) {
  const { user, hydrated: authHydrated } = useAuth();
  const [designs, setDesigns] = useState<SavedCustomDesign[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [synced, setSynced] = useState(false);
  const serverIds = useRef<Set<string>>(new Set());

  // Load local cache first (guest + instant paint), then merge server designs.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          setDesigns(parsed as SavedCustomDesign[]);
        }
      }
    } catch {
      // Ignore corrupted local storage and start fresh.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!authHydrated) return;
    if (!user) {
      serverIds.current = new Set();
      setSynced(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/designs", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { designs?: SavedCustomDesign[] };
        const remote = data.designs ?? [];
        if (cancelled) return;
        serverIds.current = new Set(remote.map((d) => d.id));

        setDesigns((prev) => {
          const remoteIds = new Set(remote.map((d) => d.id));
          // Remote wins for shared ids; keep local-only designs too.
          const localOnly = prev.filter((d) => !remoteIds.has(d.id));
          const merged = [...remote, ...localOnly]
            .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
            .slice(0, MAX_SAVED_DESIGNS);
          safePersist(merged);
          return merged;
        });

        // Upload guest designs created before sign-in.
        for (const d of designs.filter((d) => !serverIds.current.has(d.id)).slice(0, MAX_SAVED_DESIGNS)) {
          void fetch("/api/designs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(d),
          });
        }
        setSynced(true);
      } catch {
        setSynced(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per user change
  }, [authHydrated, user?.id]);

  const saveDesign = useCallback(
    (design: SavedCustomDesign): boolean => {
      let persisted = true;
      setDesigns((prev) => {
        const filtered = prev.filter((item) => item.id !== design.id);
        const next = [design, ...filtered].slice(0, MAX_SAVED_DESIGNS);
        persisted = safePersist(next);
        return next;
      });
      if (user) {
        void fetch("/api/designs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(design),
        });
      }
      return persisted;
    },
    [user],
  );

  const deleteDesign = useCallback(
    (id: string) => {
      setDesigns((prev) => {
        const next = prev.filter((item) => item.id !== id);
        safePersist(next);
        return next;
      });
      if (user) {
        void fetch(`/api/designs?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      }
    },
    [user],
  );

  const getDesignById = useCallback(
    (id: string) => designs.find((item) => item.id === id),
    [designs],
  );

  const value = useMemo<SavedDesignsContextValue>(
    () => ({ designs, hydrated, synced, saveDesign, deleteDesign, getDesignById }),
    [designs, hydrated, synced, saveDesign, deleteDesign, getDesignById],
  );

  return (
    <SavedDesignsContext.Provider value={value}>
      {children}
    </SavedDesignsContext.Provider>
  );
}
