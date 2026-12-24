"use client";

import { useSearchParams } from "next/navigation";
import { Sliders, Wrench, X } from "lucide-react";
import { Suspense, useEffect, useState } from "react";

import { LogoMark } from "@/components/layout/logo";
import { Editor2DBoundary } from "@/studio/components/artwork/Editor2DBoundary";
import { LeftSidebar } from "@/studio/components/layout/LeftSidebar";
import { RightSidebar } from "@/studio/components/layout/RightSidebar";
import { StudioHeader } from "@/studio/components/layout/StudioHeader";
import { StudioViewport3D } from "@/studio/components/viewport/StudioViewport3D";
import { GARMENT_CATEGORY_CONFIGS } from "@/studio/config/product-configs";
import { useStudioStore } from "@/studio/stores/useStudioStore";
import { formatPriceINR } from "@/lib/utils";
import type { Product } from "@/types";

function StudioShellInner() {
  const searchParams = useSearchParams();
  const productParam = searchParams.get("product");
  const designIdParam = searchParams.get("designId");

  const workspaceMode = useStudioStore((s) => s.workspaceMode);
  const setWorkspaceMode = useStudioStore((s) => s.setWorkspaceMode);
  const leftCollapsed = useStudioStore((s) => s.leftCollapsed);
  const rightCollapsed = useStudioStore((s) => s.rightCollapsed);
  const setCatalogProducts = useStudioStore((s) => s.setCatalogProducts);
  const setCatalogLoading = useStudioStore((s) => s.setCatalogLoading);
  const selectProduct = useStudioStore((s) => s.selectProduct);

  const projectName = useStudioStore((s) => s.projectName);
  const selectedCategory = useStudioStore((s) => s.selectedCategory);
  const selectedProduct = useStudioStore((s) => s.selectedProduct);
  const componentMaterials = useStudioStore((s) => s.componentMaterials);
  const layers = useStudioStore((s) => s.layers);

  const [mobileLeftOpen, setMobileLeftOpen] = useState(false);
  const [mobileRightOpen, setMobileRightOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  // Keep-alive: once an editor has been opened it stays mounted (hidden)
  // so switching 2D ⇄ 3D never destroys canvas/WebGL state.
  const [mounted2d, setMounted2d] = useState(false);

  // If ?designId= is present, default to 2D editor so existing Fabric.js saved designs reopen cleanly.
  useEffect(() => {
    if (designIdParam) {
      setWorkspaceMode("2d");
    }
  }, [designIdParam, setWorkspaceMode]);

  useEffect(() => {
    if (workspaceMode === "2d") {
      setMounted2d(true);
      // Let the (still-mounted) Fabric editor know it is visible again so it
      // can re-render and re-measure after being hidden.
      window.dispatchEvent(new CustomEvent("wyd:studio-2d-activate"));
    }
  }, [workspaceMode]);

  // Load real catalog from /api/products
  useEffect(() => {
    let cancelled = false;
    setCatalogLoading(true);
    fetch("/api/products")
      .then((res) => res.json())
      .then((data: { products?: Product[] }) => {
        if (cancelled) return;
        const list = data.products ?? [];
        setCatalogProducts(list);
        if (productParam) {
          const match = list.find((p) => p.slug === productParam);
          if (match) selectProduct(match);
        } else if (list.length > 0) {
          const customizable = list.find((p) => p.customizable) ?? list[0];
          selectProduct(customizable);
        }
      })
      .catch(() => {
        if (!cancelled) setCatalogLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [productParam, selectProduct, setCatalogLoading, setCatalogProducts]);

  const cfg = GARMENT_CATEGORY_CONFIGS[selectedCategory];

  return (
    <div className="flex h-[calc(100vh-var(--announcement-height))] min-h-[640px] flex-col overflow-hidden bg-[#181716] text-[#F6F1E9]">
      <StudioHeader onOpenPreview={() => setPreviewOpen(true)} />

      {/* 2D editor — lazily mounted on first use, then kept alive hidden so
          artwork/layers survive mode switches without re-initialization. */}
      {mounted2d ? (
        <div
          className={
            workspaceMode === "2d"
              ? "min-h-0 flex-1 overflow-hidden"
              : "hidden"
          }
        >
          <Editor2DBoundary />
        </div>
      ) : null}

      {/* 3D workstation — always mounted after first paint; the render loop
          pauses (frameloop="never") while the 2D editor is in front. */}
      <div
        className={
          workspaceMode === "3d"
            ? "relative flex min-h-0 flex-1 overflow-hidden"
            : "hidden"
        }
      >
          {/* Desktop Left Sidebar */}
          {!leftCollapsed ? (
            <div className="hidden h-full lg:flex">
              <LeftSidebar />
            </div>
          ) : null}

          {/* Center 3D Viewport */}
          <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
            <StudioViewport3D active={workspaceMode === "3d"} />

            {/* Mobile/Tablet Drawer Bar */}
            <div className="flex items-center gap-2 border-t border-white/10 bg-[#21201E] p-2 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileLeftOpen(true)}
                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-sm border border-white/10 bg-[#2A2927] text-xs font-medium text-[#F6F1E9]"
              >
                <Wrench className="h-3.5 w-3.5 text-[#B58B62]" aria-hidden="true" />
                Product &amp; Colors
              </button>
              <button
                type="button"
                onClick={() => setMobileRightOpen(true)}
                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-sm border border-white/10 bg-[#2A2927] text-xs font-medium text-[#F6F1E9]"
              >
                <Sliders className="h-3.5 w-3.5 text-[#B58B62]" aria-hidden="true" />
                Layers &amp; AI
              </button>
            </div>
          </main>

          {/* Desktop Right Sidebar */}
          {!rightCollapsed ? (
            <div className="hidden h-full lg:flex">
              <RightSidebar />
            </div>
          ) : null}

          {/* Mobile Left Drawer */}
          {mobileLeftOpen ? (
            <div className="fixed inset-0 z-50 flex lg:hidden">
              <div className="relative flex h-full w-full max-w-xs bg-[#21201E] shadow-xl">
                <button
                  type="button"
                  onClick={() => setMobileLeftOpen(false)}
                  aria-label="Close left drawer"
                  className="absolute right-2 top-2 z-10 inline-flex h-8 w-8 items-center justify-center rounded-sm border border-white/15 bg-[#181716] text-[#F6F1E9]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
                <LeftSidebar />
              </div>
              <div
                className="flex-1 bg-black/60"
                onClick={() => setMobileLeftOpen(false)}
                aria-hidden="true"
              />
            </div>
          ) : null}

          {/* Mobile Right Drawer */}
          {mobileRightOpen ? (
            <div className="fixed inset-0 z-50 flex justify-end lg:hidden">
              <div
                className="flex-1 bg-black/60"
                onClick={() => setMobileRightOpen(false)}
                aria-hidden="true"
              />
              <div className="relative flex h-full w-full max-w-xs bg-[#21201E] shadow-xl">
                <button
                  type="button"
                  onClick={() => setMobileRightOpen(false)}
                  aria-label="Close right drawer"
                  className="absolute right-2 top-2 z-10 inline-flex h-8 w-8 items-center justify-center rounded-sm border border-white/15 bg-[#181716] text-[#F6F1E9]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
                <RightSidebar />
              </div>
            </div>
          ) : null}
      </div>

      {/* Configuration Summary Preview Modal */}
      {previewOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Studio Configuration Preview"
            className="w-full max-w-lg rounded-md border border-white/15 bg-[#21201E] p-6 text-[#F6F1E9] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#B58B62]">
                  Project Summary
                </p>
                <h2 className="mt-1 font-serif text-2xl font-medium">
                  {projectName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                aria-label="Close preview"
                className="rounded-sm border border-white/10 p-1.5 text-[#C5BEB5] hover:text-[#F6F1E9]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <dl className="mt-4 space-y-2 border-y border-white/10 py-4 text-xs">
              <div className="flex justify-between">
                <dt className="text-[#9B948B]">Category</dt>
                <dd>{cfg.label}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#9B948B]">Catalog Product</dt>
                <dd>{selectedProduct?.name ?? "Base 3D Archetype"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#9B948B]">Active Layers</dt>
                <dd>{layers.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#9B948B]">Configured Components</dt>
                <dd>{Object.keys(componentMaterials).length}</dd>
              </div>
              <div className="flex justify-between font-semibold text-[#D5BFA1]">
                <dt>Estimated Total</dt>
                <dd>
                  {formatPriceINR((selectedProduct?.price ?? 1490) + cfg.customizationFee)}
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="rounded-sm bg-[#B58B62] px-4 py-2 text-xs font-semibold text-[#181716]"
              >
                Back to Studio
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function StudioShell() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[calc(100vh-var(--announcement-height))] min-h-[640px] flex-col overflow-hidden bg-[#181716]">
          {/* Header skeleton */}
          <div className="flex h-13 shrink-0 items-center gap-3 border-b border-white/10 px-4">
            <div className="h-8 w-8 animate-pulse rounded-sm bg-white/10" />
            <div className="h-4 w-32 animate-pulse rounded-sm bg-white/10" />
            <div className="ml-auto h-8 w-40 animate-pulse rounded-sm bg-white/10" />
          </div>
          <div className="flex min-h-0 flex-1">
            {/* Sidebar skeleton */}
            <div className="hidden w-[296px] flex-col gap-3 border-r border-white/10 p-4 lg:flex">
              <div className="h-4 w-28 animate-pulse rounded-sm bg-white/10" />
              <div className="grid grid-cols-3 gap-2">
                {Array.from({ length: 9 }).map((_, i) => (
                  <div key={i} className="h-10 animate-pulse rounded-sm bg-white/5" />
                ))}
              </div>
              <div className="h-24 animate-pulse rounded-sm bg-white/5" />
            </div>
            {/* Viewport skeleton */}
            <div className="relative flex flex-1 items-center justify-center">
              <div className="h-56 w-44 animate-pulse rounded-t-full bg-white/[0.04]" />
              <div className="absolute bottom-16 h-2 w-56 animate-pulse rounded-full bg-white/[0.06]" />
              <div className="absolute inset-x-0 bottom-16 flex flex-col items-center gap-3">
                <LogoMark tone="light" className="h-10 w-10 animate-pulse" />
                <p className="text-xs tracking-wide text-[#9B948B]">
                  Loading WYD Studio…
                </p>
              </div>
            </div>
            {/* Right panel skeleton */}
            <div className="hidden w-72 flex-col gap-3 border-l border-white/10 p-4 lg:flex">
              <div className="h-4 w-24 animate-pulse rounded-sm bg-white/10" />
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-12 animate-pulse rounded-sm bg-white/5" />
              ))}
            </div>
          </div>
        </div>
      }
    >
      <StudioShellInner />
    </Suspense>
  );
}
