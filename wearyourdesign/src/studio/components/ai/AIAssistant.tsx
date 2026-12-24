"use client";

import { AlertCircle, Sparkles, Upload } from "lucide-react";
import { useRef } from "react";

import { aiProviders } from "@/studio/services/ai/providers";
import { useAIStore } from "@/studio/stores/useAIStore";
import type { AIOperation, AIProviderId } from "@/studio/types";

const OPERATIONS: Array<{ id: AIOperation; label: string }> = [
  { id: "generateArtwork", label: "Generate Artwork" },
  { id: "generatePattern", label: "Generate Pattern" },
  { id: "editImage", label: "Edit Image" },
  { id: "removeBackground", label: "Remove Background" },
  { id: "inpaint", label: "Inpaint Region" },
  { id: "enhanceImage", label: "Enhance / Upscale" },
];

export function AIAssistant() {
  const fileRef = useRef<HTMLInputElement>(null);
  const {
    providerId,
    prompt,
    operation,
    sourceImageUrl,
    running,
    error,
    jobs,
    setProviderId,
    setPrompt,
    setOperation,
    setSourceImageUrl,
    runOperation,
  } = useAIStore();

  const provider = aiProviders[providerId];

  const onSelectSource = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setSourceImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-sm border border-[#B58B62]/30 bg-[#B58B62]/10 p-3">
        <div className="flex items-center gap-1.5 text-xs font-medium text-[#D5BFA1]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          AI Design Assistant (Phase 1 Contract)
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-[#B5AEA4]">
          Outputs apply as editable artwork layers. Requests route through a
          server proxy — no credentials are exposed in the browser.
        </p>
      </div>

      {/* Provider */}
      <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9B948B]">
        AI Provider
        <select
          value={providerId}
          onChange={(e) => setProviderId(e.target.value as AIProviderId)}
          className="mt-1.5 h-8 w-full rounded-sm border border-white/10 bg-[#1A1918] px-2 text-xs text-[#F6F1E9] focus:border-[#B58B62] focus:outline-none"
        >
          {Object.values(aiProviders).map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
        <span className="mt-1 block text-[10px] font-normal normal-case tracking-normal text-[#7D766E]">
          {provider.description}
        </span>
      </label>

      {/* Operation */}
      <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9B948B]">
        Operation
        <select
          value={operation}
          onChange={(e) => setOperation(e.target.value as AIOperation)}
          className="mt-1.5 h-8 w-full rounded-sm border border-white/10 bg-[#1A1918] px-2 text-xs text-[#F6F1E9] focus:border-[#B58B62] focus:outline-none"
        >
          {OPERATIONS.map((op) => (
            <option key={op.id} value={op.id}>
              {op.label}
            </option>
          ))}
        </select>
      </label>

      {/* Prompt */}
      <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9B948B]">
        Prompt
        <textarea
          rows={3}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe botanical line-art, crest emblem, or seamless textile pattern…"
          className="mt-1.5 w-full rounded-sm border border-white/10 bg-[#1A1918] p-2.5 text-xs text-[#F6F1E9] placeholder:text-[#6E6860] focus:border-[#B58B62] focus:outline-none"
        />
      </label>

      {/* Source Image */}
      <div>
        <input
          ref={fileRef}
          type="file"
          accept=".png,.jpg,.jpeg,image/png,image/jpeg"
          onChange={(e) => onSelectSource(e.target.files)}
          className="sr-only"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-sm border border-white/10 bg-[#2A2927] text-xs text-[#E6E0D6] hover:border-white/25"
        >
          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
          {sourceImageUrl ? "Change Source Image" : "Attach Reference Image"}
        </button>
      </div>

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-sm border border-amber-500/40 bg-amber-500/10 p-2.5 text-[11px] text-amber-200"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => void runOperation()}
        disabled={running}
        className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-sm bg-[#B58B62] text-xs font-medium text-[#1A1918] transition-colors hover:bg-[#C9A278] disabled:opacity-50"
      >
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
        {running ? "Processing…" : "Run AI Operation"}
      </button>

      {jobs.length > 0 ? (
        <div className="border-t border-white/10 pt-3">
          <p className="text-[10px] uppercase tracking-wider text-[#9B948B]">
            Job History ({jobs.length})
          </p>
          <ul className="mt-2 space-y-1.5">
            {jobs.slice(0, 4).map((job) => (
              <li
                key={job.jobId}
                className="rounded-sm border border-white/10 bg-[#1A1918] p-2 text-[10px]"
              >
                <div className="flex justify-between text-[#E6E0D6]">
                  <span>{job.operation}</span>
                  <span className="uppercase text-[#B58B62]">{job.status}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
