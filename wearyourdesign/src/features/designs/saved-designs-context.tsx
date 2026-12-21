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

import type { SavedCustomDesign } from "@/types/studio";

interface SavedDesignsContextValue {
  designs: SavedCustomDesign[];
  hydrated: boolean;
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
  const [designs, setDesigns] = useState<SavedCustomDesign[]>([]);
  const [hydrated, setHydrated] = useState(false);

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

  const saveDesign = useCallback((design: SavedCustomDesign): boolean => {
    let persisted = true;
    setDesigns((prev) => {
      const filtered = prev.filter((item) => item.id !== design.id);
      const next = [design, ...filtered].slice(0, MAX_SAVED_DESIGNS);
      persisted = safePersist(next);
      return next;
    });
    return persisted;
  }, []);

  const deleteDesign = useCallback((id: string) => {
    setDesigns((prev) => {
      const next = prev.filter((item) => item.id !== id);
      safePersist(next);
      return next;
    });
  }, []);

  const getDesignById = useCallback(
    (id: string) => designs.find((item) => item.id === id),
    [designs],
  );

  const value = useMemo<SavedDesignsContextValue>(
    () => ({ designs, hydrated, saveDesign, deleteDesign, getDesignById }),
    [designs, hydrated, saveDesign, deleteDesign, getDesignById],
  );

  return (
    <SavedDesignsContext.Provider value={value}>
      {children}
    </SavedDesignsContext.Provider>
  );
}
