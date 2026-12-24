"use client";

import {
  Camera,
  Grid3X3,
  Maximize2,
  Minimize2,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import dynamic from "next/dynamic";
import { Component, type ErrorInfo, type ReactNode, useCallback, useRef, useState } from "react";

import { GARMENT_CATEGORY_CONFIGS } from "@/studio/config/product-configs";
import { useStudioStore } from "@/studio/stores/useStudioStore";
import type { CameraPreset } from "@/studio/types";
import { cn } from "@/lib/utils";

const SceneCanvas = dynamic(
  () =>
    import("@/studio/components/viewport/SceneCanvas").then(
      (mod) => mod.SceneCanvas,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#1A1918] text-xs text-[#A9A299]">
        Initializing WebGL 3D Viewport…
      </div>
    ),
  },
);

class ViewportErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[StudioViewport3D] WebGL error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#1A1918] p-6 text-center">
          <p className="font-serif text-lg text-[#F6F1E9]">
            3D WebGL Viewport Unavailable
          </p>
          <p className="max-w-md text-xs text-[#A9A299]">
            {this.state.message || "Your browser could not initialize a WebGL context."}
          </p>
          <p className="text-[11px] text-[#B58B62]">
            Switch to 2D Artwork Mode in the top bar to continue designing.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

const VIEW_PRESETS: Array<{ id: CameraPreset; label: string }> = [
  { id: "perspective", label: "3D" },
  { id: "front", label: "Front" },
  { id: "back", label: "Back" },
  { id: "left", label: "Left" },
  { id: "right", label: "Right" },
];

export function StudioViewport3D({ active = true }: { active?: boolean }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const screenshotFnRef = useRef<(() => string) | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const selectedCategory = useStudioStore((s) => s.selectedCategory);
  const selectedProduct = useStudioStore((s) => s.selectedProduct);
  const selectedComponentId = useStudioStore((s) => s.selectedComponentId);
  const camera = useStudioStore((s) => s.camera);
  const setCameraPreset = useStudioStore((s) => s.setCameraPreset);
  const zoomCamera = useStudioStore((s) => s.zoomCamera);
  const resetCamera = useStudioStore((s) => s.resetCamera);
  const toggleGrid = useStudioStore((s) => s.toggleGrid);
  const toggleAutoRotate = useStudioStore((s) => s.toggleAutoRotate);

  const cfg = GARMENT_CATEGORY_CONFIGS[selectedCategory];
  const activeComponent = cfg.components.find((c) => c.id === selectedComponentId);

  const handleRegisterScreenshot = useCallback((fn: () => string) => {
    screenshotFnRef.current = fn;
  }, []);

  const handleScreenshot = () => {
    const fn = screenshotFnRef.current;
    if (!fn) return;
    const dataUrl = fn();
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `wyd-3d-${selectedCategory}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleToggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      void el.requestFullscreen().then(() => setIsFullscreen(true));
    } else {
      void document.exitFullscreen().then(() => setIsFullscreen(false));
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative flex h-full w-full flex-1 flex-col overflow-hidden bg-[#1A1918]"
    >
      {/* Top-Left Status Badge */}
      <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap items-center gap-2">
        <span className="rounded-sm border border-white/10 bg-[#22201E]/85 px-2.5 py-1 text-[11px] font-medium text-[#F6F1E9] backdrop-blur-md">
          {selectedProduct?.name ?? cfg.label}
        </span>
        <span className="rounded-sm border border-[#B58B62]/30 bg-[#22201E]/85 px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#D5BFA1] backdrop-blur-md">
          {cfg.modelUrl ? "GLB Model" : "Procedural 3D Stage"}
        </span>
        {activeComponent ? (
          <span className="hidden rounded-sm border border-white/10 bg-[#22201E]/85 px-2.5 py-1 text-[10px] text-[#A9A299] backdrop-blur-md sm:inline-block">
            Selected: <strong className="text-[#F6F1E9]">{activeComponent.label}</strong>
          </span>
        ) : null}
      </div>

      {/* Top-Right View Presets */}
      <div className="absolute right-3 top-3 z-10 flex items-center gap-1 rounded-sm border border-white/10 bg-[#22201E]/85 p-1 backdrop-blur-md">
        {VIEW_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => setCameraPreset(preset.id)}
            className={cn(
              "rounded-sm px-2 py-1 text-[11px] font-medium transition-colors",
              camera.preset === preset.id
                ? "bg-[#B58B62] text-[#1A1918]"
                : "text-[#C5BEB5] hover:bg-white/10 hover:text-[#F6F1E9]",
            )}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* 3D WebGL Canvas */}
      <div className="h-full w-full flex-1">
        <ViewportErrorBoundary>
          <SceneCanvas
            modelUrl={cfg.modelUrl}
            onRegisterScreenshot={handleRegisterScreenshot}
            active={active}
          />
        </ViewportErrorBoundary>
      </div>

      {/* Bottom Floating Camera Toolbar */}
      <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-sm border border-white/10 bg-[#22201E]/90 px-2 py-1 shadow-lg backdrop-blur-md">
        <button
          type="button"
          onClick={() => zoomCamera(0.15)}
          title="Zoom In"
          aria-label="Zoom In"
          className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-[#C5BEB5] hover:bg-white/10 hover:text-[#F6F1E9]"
        >
          <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <span className="min-w-10 text-center font-mono text-[10px] text-[#A9A299]">
          {Math.round(camera.zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => zoomCamera(-0.15)}
          title="Zoom Out"
          aria-label="Zoom Out"
          className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-[#C5BEB5] hover:bg-white/10 hover:text-[#F6F1E9]"
        >
          <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <span className="mx-1 h-4 w-px bg-white/10" aria-hidden="true" />
        <button
          type="button"
          onClick={toggleAutoRotate}
          aria-pressed={camera.autoRotate}
          title="Toggle Turntable Auto-Rotate"
          aria-label="Toggle Auto-Rotate"
          className={cn(
            "inline-flex h-7 w-7 items-center justify-center rounded-sm transition-colors",
            camera.autoRotate
              ? "bg-[#B58B62]/25 text-[#D5BFA1]"
              : "text-[#C5BEB5] hover:bg-white/10 hover:text-[#F6F1E9]",
          )}
        >
          <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={toggleGrid}
          aria-pressed={camera.showGrid}
          title="Toggle Viewport Grid"
          aria-label="Toggle Viewport Grid"
          className={cn(
            "inline-flex h-7 w-7 items-center justify-center rounded-sm transition-colors",
            camera.showGrid
              ? "bg-[#B58B62]/25 text-[#D5BFA1]"
              : "text-[#C5BEB5] hover:bg-white/10 hover:text-[#F6F1E9]",
          )}
        >
          <Grid3X3 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={resetCamera}
          title="Reset Camera & Fit"
          aria-label="Reset Camera"
          className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-[#C5BEB5] hover:bg-white/10 hover:text-[#F6F1E9]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleScreenshot}
          title="Capture 3D Screenshot"
          aria-label="Capture 3D Screenshot"
          className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-[#C5BEB5] hover:bg-white/10 hover:text-[#F6F1E9]"
        >
          <Camera className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleToggleFullscreen}
          title="Toggle Fullscreen"
          aria-label="Toggle Fullscreen"
          className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-[#C5BEB5] hover:bg-white/10 hover:text-[#F6F1E9]"
        >
          {isFullscreen ? (
            <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
