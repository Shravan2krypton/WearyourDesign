"use client";

import { create } from "zustand";

import { aiProviders } from "@/studio/services/ai/providers";
import type { AIJobResult, AIOperation, AIProviderId, AIRequestPayload } from "@/studio/types";

interface AIStoreState {
  providerId: AIProviderId;
  prompt: string;
  operation: AIOperation;
  sourceImageUrl: string | null;
  running: boolean;
  error: string | null;
  jobs: AIJobResult[];
  setProviderId: (id: AIProviderId) => void;
  setPrompt: (prompt: string) => void;
  setOperation: (op: AIOperation) => void;
  setSourceImageUrl: (url: string | null) => void;
  clearError: () => void;
  runOperation: () => Promise<void>;
}

export const useAIStore = create<AIStoreState>((set, get) => ({
  providerId: "comfyui-local",
  prompt: "",
  operation: "generateArtwork",
  sourceImageUrl: null,
  running: false,
  error: null,
  jobs: [],

  setProviderId: (providerId) => set({ providerId, error: null }),
  setPrompt: (prompt) => set({ prompt, error: null }),
  setOperation: (operation) => set({ operation, error: null }),
  setSourceImageUrl: (sourceImageUrl) => set({ sourceImageUrl, error: null }),
  clearError: () => set({ error: null }),

  runOperation: async () => {
    const { providerId, prompt, operation, sourceImageUrl } = get();
    const needsPrompt =
      operation === "generateArtwork" ||
      operation === "generatePattern" ||
      operation === "editImage" ||
      operation === "inpaint";
    if (needsPrompt && prompt.trim().length < 3) {
      set({ error: "Enter a descriptive prompt (at least 3 characters)." });
      return;
    }
    const needsSource =
      operation === "editImage" ||
      operation === "removeBackground" ||
      operation === "inpaint" ||
      operation === "enhanceImage";
    if (needsSource && !sourceImageUrl) {
      set({ error: "Upload or select a source image for this operation." });
      return;
    }

    set({ running: true, error: null });
    const provider = aiProviders[providerId];
    const payload: AIRequestPayload = {
      operation,
      prompt: prompt.trim(),
      sourceImageUrl: sourceImageUrl ?? undefined,
    };

    try {
      const result = await provider[operation](payload);
      set((state) => ({
        running: false,
        error: result.error ?? null,
        jobs: [result, ...state.jobs].slice(0, 12),
      }));
    } catch (err) {
      set({
        running: false,
        error: err instanceof Error ? err.message : "AI service request failed.",
      });
    }
  },
}));
