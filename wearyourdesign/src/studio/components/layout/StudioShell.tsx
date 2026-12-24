"use client";

import { useSearchParams } from "next/navigation";
import { Sliders, Wrench, X } from "lucide-react";
import { Suspense, useEffect, useState } from "react";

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

  // If ?designId= is present, default to 2D editor so existing Fabric.js saved designs reopen cleanly.
  useEffect(() => {
    if (designIdParam) {
      setWorkspaceMode("2d");
    }
  }, [designIdParam, setWorkspaceMode]);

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

      {workspaceMode === "2d" ? (
        <div className="min-h-0 flex-1 overflow-hidden">
          <Editor2DBoundary />
        </div>
      ) : (
        <div className="relative flex min-h-0 flex-1 overflow-hidden">
          {/* Desktop Left Sidebar */}
          {!leftCollapsed ? (
            <div className="hidden h-full lg:flex">
              <LeftSidebar />
            </div>
          ) : null}

          {/* Center 3D Viewport */}
          <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
            <StudioViewport3D />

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
      )}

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
        <div className="flex min-h-[70vh] items-center justify-center bg-[#181716] text-xs text-[#9B948B]">
          Loading WYD 3D Studio…
        </div>
      }
    >
      <StudioShellInner />
    </Suspense>
  );
}
