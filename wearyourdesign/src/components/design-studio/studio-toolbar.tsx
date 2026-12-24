"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Download,
  Eye,
  Grid3X3,
  Hand,
  MousePointer2,
  Redo2,
  RotateCcw,
  Save,
  ShoppingBag,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useState } from "react";

import { LogoMark } from "@/components/layout/logo";
import { cn, formatPriceINR } from "@/lib/utils";

interface StudioToolbarProps {
  title: string;
  onTitleChange: (value: string) => void;
  totalPrice: number;
  canUndo: boolean;
  canRedo: boolean;
  zoom: number;
  showGrid: boolean;
  panMode: boolean;
  lastSavedLabel: string | null;
  onUndo: () => void;
  onRedo: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomFit: () => void;
  onToggleGrid: () => void;
  onTogglePanMode: () => void;
  onSave: () => void;
  onPreview: () => void;
  onReset: () => void;
  onExportComposite: () => void;
  onExportTransparent: () => void;
  onExportJson: () => void;
  onAddToCart: () => void;
}

export function StudioToolbar(props: StudioToolbarProps) {
  const [exportOpen, setExportOpen] = useState(false);

  return (
    <header className="relative z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-surface px-3 sm:px-4">
      {/* Left: Brand & Editable Title */}
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <Link
          href="/"
          aria-label="Back to WearYourDesign"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-border text-espresso transition-colors hover:bg-soft/60"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </Link>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <LogoMark className="hidden h-6 w-6 md:block" />
            <span className="hidden font-serif text-base font-semibold tracking-tight text-espresso md:inline">
              Studio
            </span>
            <span className="hidden h-3.5 w-px bg-border md:inline-block" aria-hidden="true" />
            <input
              type="text"
              value={props.title}
              onChange={(e) => props.onTitleChange(e.target.value)}
              aria-label="Design title"
              maxLength={48}
              className="w-32 truncate rounded-sm border border-transparent bg-transparent px-1.5 py-0.5 text-sm font-medium text-espresso transition-colors hover:border-border focus:border-sand focus:bg-ivory focus:outline-none sm:w-44"
            />
          </div>
          {props.lastSavedLabel ? (
            <p className="hidden px-1.5 text-[10px] text-warm-grey sm:block">
              {props.lastSavedLabel}
            </p>
          ) : null}
        </div>
      </div>

      {/* Center: Canvas Controls */}
      <div className="hidden items-center gap-1 rounded-sm border border-border bg-ivory/70 p-0.5 lg:flex">
        <button
          type="button"
          onClick={props.onUndo}
          disabled={!props.canUndo}
          title="Undo (Ctrl+Z)"
          aria-label="Undo"
          className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-espresso transition-colors hover:bg-surface disabled:opacity-35"
        >
          <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={props.onRedo}
          disabled={!props.canRedo}
          title="Redo (Ctrl+Shift+Z)"
          aria-label="Redo"
          className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-espresso transition-colors hover:bg-surface disabled:opacity-35"
        >
          <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <span className="mx-0.5 h-4 w-px bg-border" aria-hidden="true" />
        <button
          type="button"
          onClick={props.onTogglePanMode}
          aria-pressed={props.panMode}
          title={props.panMode ? "Switch to Select tool" : "Switch to Pan (Hand) tool"}
          aria-label={props.panMode ? "Select tool" : "Pan tool"}
          className={cn(
            "inline-flex h-7 w-7 items-center justify-center rounded-sm transition-colors",
            props.panMode ? "bg-contrast text-ivory" : "text-espresso hover:bg-surface",
          )}
        >
          {props.panMode ? (
            <Hand className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <MousePointer2 className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          onClick={props.onToggleGrid}
          aria-pressed={props.showGrid}
          title="Toggle grid overlay"
          aria-label="Toggle grid"
          className={cn(
            "inline-flex h-7 w-7 items-center justify-center rounded-sm transition-colors",
            props.showGrid ? "bg-soft text-espresso" : "text-espresso hover:bg-surface",
          )}
        >
          <Grid3X3 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <span className="mx-0.5 h-4 w-px bg-border" aria-hidden="true" />
        <button
          type="button"
          onClick={props.onZoomOut}
          title="Zoom out"
          aria-label="Zoom out"
          className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-espresso hover:bg-surface"
        >
          <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={props.onZoomFit}
          title="Reset zoom to fit"
          className="min-w-11 rounded-sm px-1.5 text-center text-[11px] font-medium text-espresso hover:bg-surface"
        >
          {Math.round(props.zoom * 100)}%
        </button>
        <button
          type="button"
          onClick={props.onZoomIn}
          title="Zoom in"
          aria-label="Zoom in"
          className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-espresso hover:bg-surface"
        >
          <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={props.onReset}
          title="Reset canvas"
          aria-label="Reset canvas"
          className="hidden h-8 items-center gap-1.5 rounded-sm border border-border px-2.5 text-xs font-medium text-warm-grey transition-colors hover:border-espresso/40 hover:text-espresso sm:inline-flex"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden xl:inline">Reset</span>
        </button>
        <button
          type="button"
          onClick={props.onSave}
          title="Save design locally"
          className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-border bg-surface px-2.5 text-xs font-medium text-espresso transition-colors hover:bg-soft/60"
        >
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Save</span>
        </button>
        <button
          type="button"
          onClick={props.onPreview}
          title="Preview front & back"
          className="hidden h-8 items-center gap-1.5 rounded-sm border border-border bg-surface px-2.5 text-xs font-medium text-espresso transition-colors hover:bg-soft/60 md:inline-flex"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden xl:inline">Preview</span>
        </button>

        {/* Export dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setExportOpen((v) => !v)}
            aria-expanded={exportOpen}
            className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-border bg-surface px-2.5 text-xs font-medium text-espresso transition-colors hover:bg-soft/60"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Export</span>
          </button>
          {exportOpen ? (
            <>
              <div
                className="fixed inset-0 z-20"
                onClick={() => setExportOpen(false)}
                aria-hidden="true"
              />
              <div className="absolute right-0 top-10 z-30 w-56 rounded-md border border-border bg-surface p-1.5 shadow-card">
                <button
                  type="button"
                  onClick={() => {
                    setExportOpen(false);
                    props.onExportComposite();
                  }}
                  className="block w-full rounded-sm px-3 py-2 text-left text-xs text-espresso hover:bg-soft/60"
                >
                  <span className="block font-medium">High-Res Mockup (PNG)</span>
                  <span className="block text-[11px] text-warm-grey">Product + design composite</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExportOpen(false);
                    props.onExportTransparent();
                  }}
                  className="block w-full rounded-sm px-3 py-2 text-left text-xs text-espresso hover:bg-soft/60"
                >
                  <span className="block font-medium">Transparent Artwork (PNG)</span>
                  <span className="block text-[11px] text-warm-grey">Print-ready artwork only</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExportOpen(false);
                    props.onExportJson();
                  }}
                  className="block w-full rounded-sm px-3 py-2 text-left text-xs text-espresso hover:bg-soft/60"
                >
                  <span className="block font-medium">Design Data (JSON)</span>
                  <span className="block text-[11px] text-warm-grey">Editable project snapshot</span>
                </button>
              </div>
            </>
          ) : null}
        </div>

        <button
          type="button"
          onClick={props.onAddToCart}
          className="inline-flex h-8 items-center gap-1.5 rounded-sm bg-contrast px-3 text-xs font-medium text-ivory transition-colors hover:bg-espresso sm:px-3.5"
        >
          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Add to Bag ·</span>
          <span>{formatPriceINR(props.totalPrice)}</span>
        </button>
      </div>
    </header>
  );
}
