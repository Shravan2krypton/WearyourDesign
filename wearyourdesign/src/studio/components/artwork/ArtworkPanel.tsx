"use client";

import { Type, Upload } from "lucide-react";
import { useRef, useState } from "react";

import { STUDIO_GRAPHICS } from "@/lib/studio-graphics";
import { useStudioStore } from "@/studio/stores/useStudioStore";

const ALLOWED_MIME = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/svg+xml",
]);
const MAX_BYTES = 5 * 1024 * 1024;

export function ArtworkPanel() {
  const fileRef = useRef<HTMLInputElement>(null);
  const addLayer = useStudioStore((s) => s.addLayer);
  const setWorkspaceMode = useStudioStore((s) => s.setWorkspaceMode);
  const [textInput, setTextInput] = useState("ATELIER");
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleUpload = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    if (!ALLOWED_MIME.has(file.type)) {
      setUploadError("Invalid file type. Upload PNG, JPG, JPEG, or SVG only.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setUploadError("File exceeds 5 MB upload limit.");
      return;
    }
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const url = typeof reader.result === "string" ? reader.result : undefined;
      if (!url) return;
      addLayer({
        name: file.name.slice(0, 24),
        type: "artwork",
        assetUrl: url,
        assetName: file.name,
        colorHex: "#FFFFFF",
      });
    };
    reader.readAsDataURL(file);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div className="space-y-4">
      {/* Upload Artwork */}
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9B948B]">
          Upload Image / Logo / SVG
        </p>
        <input
          ref={fileRef}
          type="file"
          accept=".png,.jpg,.jpeg,.svg,image/png,image/jpeg,image/svg+xml"
          onChange={(e) => handleUpload(e.target.files)}
          className="sr-only"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="mt-2 flex w-full flex-col items-center justify-center gap-1.5 rounded-sm border border-dashed border-[#B58B62]/60 bg-[#1A1918] px-3 py-5 text-center transition-colors hover:border-[#B58B62] hover:bg-[#2A2927]"
        >
          <Upload className="h-5 w-5 text-[#B58B62]" aria-hidden="true" />
          <span className="text-xs font-medium text-[#F6F1E9]">
            Select PNG, JPG, or SVG
          </span>
          <span className="text-[10px] text-[#9B948B]">
            Transparent PNGs supported · Max 5 MB
          </span>
        </button>
        {uploadError ? (
          <p role="alert" className="mt-2 rounded-sm border border-red-400/30 bg-red-500/10 px-2.5 py-1.5 text-[11px] text-red-300">
            {uploadError}
          </p>
        ) : null}
      </div>

      {/* Add Text Layer */}
      <div className="border-t border-white/10 pt-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9B948B]">
          Add Text Layer
        </p>
        <div className="mt-2 flex gap-1.5">
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            maxLength={32}
            placeholder="Enter text…"
            className="h-8 flex-1 rounded-sm border border-white/10 bg-[#1A1918] px-2.5 text-xs text-[#F6F1E9] focus:border-[#B58B62] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => {
              if (!textInput.trim()) return;
              addLayer({
                name: textInput.trim().slice(0, 18),
                type: "text",
                textContent: textInput.trim(),
                colorHex: "#F6F1E9",
              });
            }}
            className="inline-flex h-8 items-center gap-1 rounded-sm bg-[#B58B62] px-2.5 text-xs font-medium text-[#1A1918]"
          >
            <Type className="h-3.5 w-3.5" aria-hidden="true" />
            Add
          </button>
        </div>
      </div>

      {/* Built-in Vector Graphics */}
      <div className="border-t border-white/10 pt-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9B948B]">
          Atelier Graphics &amp; Logos
        </p>
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {STUDIO_GRAPHICS.slice(0, 6).map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() =>
                addLayer({
                  name: g.name,
                  type: "logo",
                  colorHex: "#B58B62",
                  assetName: g.id,
                })
              }
              className="flex flex-col items-center gap-1 rounded-sm border border-white/10 bg-[#2A2927] p-2 text-center hover:border-[#B58B62]"
            >
              <span className="truncate text-[10px] text-[#E6E0D6]">
                {g.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-white/10 pt-3">
        <button
          type="button"
          onClick={() => setWorkspaceMode("2d")}
          className="w-full rounded-sm border border-[#B58B62]/50 bg-[#B58B62]/10 py-2 text-xs font-medium text-[#D5BFA1] transition-colors hover:bg-[#B58B62]/20"
        >
          Open Full 2D Artwork Canvas →
        </button>
      </div>
    </div>
  );
}
