"use client";

import { create } from "zustand";

import type { ComponentMaterialState, StudioLayer } from "@/studio/types";

export interface StudioSnapshot {
  componentMaterials: Record<string, ComponentMaterialState>;
  layers: StudioLayer[];
}

interface HistoryState {
  past: StudioSnapshot[];
  future: StudioSnapshot[];
  push: (snapshot: StudioSnapshot) => void;
  undo: (current: StudioSnapshot) => StudioSnapshot | null;
  redo: (current: StudioSnapshot) => StudioSnapshot | null;
  clear: () => void;
}

const MAX_HISTORY = 40;

function cloneSnapshot(s: StudioSnapshot): StudioSnapshot {
  return {
    componentMaterials: structuredClone(s.componentMaterials),
    layers: structuredClone(s.layers),
  };
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
  past: [],
  future: [],
  push: (snapshot) =>
    set((state) => {
      const nextPast = [...state.past, cloneSnapshot(snapshot)];
      if (nextPast.length > MAX_HISTORY) nextPast.shift();
      return { past: nextPast, future: [] };
    }),
  undo: (current) => {
    const { past, future } = get();
    if (past.length === 0) return null;
    const previous = past[past.length - 1];
    set({
      past: past.slice(0, -1),
      future: [cloneSnapshot(current), ...future].slice(0, MAX_HISTORY),
    });
    return cloneSnapshot(previous);
  },
  redo: (current) => {
    const { past, future } = get();
    if (future.length === 0) return null;
    const next = future[0];
    set({
      past: [...past, cloneSnapshot(current)].slice(-MAX_HISTORY),
      future: future.slice(1),
    });
    return cloneSnapshot(next);
  },
  clear: () => set({ past: [], future: [] }),
}));
