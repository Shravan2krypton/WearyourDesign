"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Box,
  Download,
  Eye,
  PanelLeft,
  PanelRight,
  PenTool,
  Redo2,
  Save,
  ShoppingBag,
  Undo2,
  User,
} from "lucide-react";

import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/features/auth/auth-context";
import { useCart } from "@/features/cart/cart-context";
import { useSavedDesigns } from "@/features/designs/saved-designs-context";
import { GARMENT_CATEGORY_CONFIGS } from "@/studio/config/product-configs";
import { useHistoryStore } from "@/studio/stores/useHistoryStore";
import { useStudioStore } from "@/studio/stores/useStudioStore";
import { cn, formatPriceINR } from "@/lib/utils";
import type { SavedCustomDesign } from "@/types/studio";

export function StudioHeader({ onOpenPreview }: { onOpenPreview: () => void }) {
  const router = useRouter();
  const { showToast } = useToast();
  const { user } = useAuth();
  const { addItem } = useCart();
  const { saveDesign } = useSavedDesigns();

  const projectId = useStudioStore((s) => s.projectId);
  const projectName = useStudioStore((s) => s.projectName);
  const setProjectName = useStudioStore((s) => s.setProjectName);
  const saveStatus = useStudioStore((s) => s.saveStatus);
  const setSaveStatus = useStudioStore((s) => s.setSaveStatus);
  const workspaceMode = useStudioStore((s) => s.workspaceMode);
  const setWorkspaceMode = useStudioStore((s) => s.setWorkspaceMode);
  const toggleLeftSidebar = useStudioStore((s) => s.toggleLeftSidebar);
  const toggleRightSidebar = useStudioStore((s) => s.toggleRightSidebar);

  const selectedCategory = useStudioStore((s) => s.selectedCategory);
  const selectedProduct = useStudioStore((s) => s.selectedProduct);
  const selectedSize = useStudioStore((s) => s.selectedSize);
  const componentMaterials = useStudioStore((s) => s.componentMaterials);
  const layers = useStudioStore((s) => s.layers);
  const performUndo = useStudioStore((s) => s.performUndo);
  const performRedo = useStudioStore((s) => s.performRedo);

  const canUndo = useHistoryStore((s) => s.past.length > 0);
  const canRedo = useHistoryStore((s) => s.future.length > 0);

  const cfg = GARMENT_CATEGORY_CONFIGS[selectedCategory];
  const basePrice = selectedProduct?.price ?? 1490;
  const totalPrice = basePrice + cfg.customizationFee;

  const buildSnapshot = (): SavedCustomDesign => {
    const primaryComp = cfg.components[0]?.id ?? "body";
    const primaryMat = componentMaterials[primaryComp];
    return {
      id: projectId,
      title: projectName.trim() || "Untitled Studio Project",
      studioProductId: selectedCategory,
      productId: selectedProduct?.id ?? `studio-${selectedCategory}`,
      productName: selectedProduct?.name ?? cfg.label,
      productSlug: selectedProduct?.slug ?? selectedCategory,
      category: cfg.storeCategory,
      colorHex: primaryMat?.colorHex ?? "#F6F1E9",
      colorLabel: primaryMat?.fabric ?? "Custom",
      size: selectedSize,
      basePrice,
      customizationFee: cfg.customizationFee,
      totalPrice,
      viewData: {
        front: JSON.stringify({
          mode: "3d-studio-v1",
          category: selectedCategory,
          componentMaterials,
          layers,
        }),
      },
      previews: {},
      activeView: "front",
      hasElementsOutsideZone: false,
      updatedAt: new Date().toISOString(),
    };
  };

  const handleSave = () => {
    if (!user) {
      showToast("Saved locally — sign in to sync designs to your account.", "info");
    }
    setSaveStatus("saving");
    const snapshot = buildSnapshot();
    const ok = saveDesign(snapshot);
    setSaveStatus(ok ? "saved" : "unsaved");
    if (user) {
      showToast(`Saved "${snapshot.title}" to your account`);
    }
  };

  const handleExport = () => {
    const snapshot = buildSnapshot();
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wyd-3d-${snapshot.productSlug}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Studio project JSON exported");
  };

  const handleAddToCart = () => {
    if (!selectedProduct) {
      showToast("Select a catalog product from the left sidebar to add to bag.", "info");
      return;
    }
    const snapshot = buildSnapshot();
    saveDesign(snapshot);
    setSaveStatus("saved");
    addItem(selectedProduct.id, 1, {
      customDesignId: snapshot.id,
      designTitle: snapshot.title,
      colorLabel: snapshot.colorLabel,
      colorHex: snapshot.colorHex,
      size: snapshot.size,
      customizationFee: snapshot.customizationFee,
    });
    showToast(`Added "${snapshot.title}" to your shopping bag`);
    router.push("/cart");
  };

  return (
    <header className="flex h-13 shrink-0 items-center justify-between gap-2 border-b border-white/10 bg-[#181716] px-3 text-[#F6F1E9]">
      {/* Left: Brand + Sidebar Toggle + Project Name */}
      <div className="flex min-w-0 items-center gap-2">
        <Link
          href="/"
          aria-label="Back to WearYourDesign Store"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-white/10 bg-[#242321] text-[#E6E0D6] hover:border-[#B58B62]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </Link>

        <button
          type="button"
          onClick={toggleLeftSidebar}
          aria-label="Toggle Left Sidebar"
          className="hidden h-8 w-8 items-center justify-center rounded-sm border border-white/10 bg-[#242321] text-[#C5BEB5] hover:text-[#F6F1E9] lg:inline-flex"
        >
          <PanelLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="hidden items-baseline gap-1.5 sm:flex">
          <span className="font-serif text-base font-semibold tracking-tight text-[#F6F1E9]">
            WYD
          </span>
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#B58B62]">
            Studio 3D
          </span>
        </div>

        <span className="hidden h-4 w-px bg-white/10 sm:inline-block" aria-hidden="true" />

        <input
          type="text"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          aria-label="Project name"
          maxLength={48}
          className="w-28 truncate rounded-sm border border-transparent bg-transparent px-2 py-1 text-xs font-medium text-[#F6F1E9] hover:border-white/15 focus:border-[#B58B62] focus:bg-[#242321] focus:outline-none sm:w-44"
        />

        <span className="hidden rounded-sm bg-white/5 px-2 py-0.5 text-[10px] capitalize text-[#9B948B] md:inline-block">
          {saveStatus}
        </span>
      </div>

      {/* Center: 3D / 2D Mode Switch + Undo / Redo */}
      <div className="flex items-center gap-1.5">
        <div className="inline-flex rounded-sm border border-white/10 bg-[#242321] p-0.5">
          <button
            type="button"
            onClick={() => setWorkspaceMode("3d")}
            className={cn(
              "inline-flex h-7 items-center gap-1.5 rounded-sm px-2.5 text-[11px] font-medium transition-colors",
              workspaceMode === "3d"
                ? "bg-[#B58B62] text-[#181716]"
                : "text-[#C5BEB5] hover:text-[#F6F1E9]",
            )}
          >
            <Box className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">3D Viewport</span>
          </button>
          <button
            type="button"
            onClick={() => setWorkspaceMode("2d")}
            className={cn(
              "inline-flex h-7 items-center gap-1.5 rounded-sm px-2.5 text-[11px] font-medium transition-colors",
              workspaceMode === "2d"
                ? "bg-[#B58B62] text-[#181716]"
                : "text-[#C5BEB5] hover:text-[#F6F1E9]",
            )}
          >
            <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">2D Editor</span>
          </button>
        </div>

        <div className="hidden items-center gap-0.5 rounded-sm border border-white/10 bg-[#242321] p-0.5 md:flex">
          <button
            type="button"
            onClick={performUndo}
            disabled={!canUndo}
            aria-label="Undo"
            title="Undo"
            className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-[#C5BEB5] hover:bg-white/10 hover:text-[#F6F1E9] disabled:opacity-30"
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={performRedo}
            disabled={!canRedo}
            aria-label="Redo"
            title="Redo"
            className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-[#C5BEB5] hover:bg-white/10 hover:text-[#F6F1E9] disabled:opacity-30"
          >
            <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Right: Auth, Preview, Save, Export, Add to Bag */}
      <div className="flex items-center gap-1.5">
        {!user ? (
          <Link
            href="/login?next=/design-studio"
            className="hidden h-8 items-center gap-1.5 rounded-sm border border-white/15 px-2.5 text-[11px] font-medium text-[#D5BFA1] hover:border-[#B58B62] xl:inline-flex"
          >
            <User className="h-3.5 w-3.5" aria-hidden="true" />
            Sign In
          </Link>
        ) : null}

        <button
          type="button"
          onClick={onOpenPreview}
          className="hidden h-8 items-center gap-1.5 rounded-sm border border-white/10 bg-[#242321] px-2.5 text-xs text-[#E6E0D6] hover:border-white/25 md:inline-flex"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden xl:inline">Preview</span>
        </button>

        <button
          type="button"
          onClick={handleSave}
          className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-white/10 bg-[#242321] px-2.5 text-xs text-[#E6E0D6] hover:border-[#B58B62]"
        >
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Save</span>
        </button>

        <button
          type="button"
          onClick={handleExport}
          className="hidden h-8 items-center gap-1.5 rounded-sm border border-white/10 bg-[#242321] px-2.5 text-xs text-[#E6E0D6] hover:border-white/25 sm:inline-flex"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden xl:inline">Export</span>
        </button>

        <button
          type="button"
          onClick={handleAddToCart}
          className="inline-flex h-8 items-center gap-1.5 rounded-sm bg-[#B58B62] px-3 text-xs font-semibold text-[#181716] transition-colors hover:bg-[#C9A278]"
        >
          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Add to Bag ·</span>
          <span>{formatPriceINR(totalPrice)}</span>
        </button>

        <button
          type="button"
          onClick={toggleRightSidebar}
          aria-label="Toggle Right Sidebar"
          className="hidden h-8 w-8 items-center justify-center rounded-sm border border-white/10 bg-[#242321] text-[#C5BEB5] hover:text-[#F6F1E9] lg:inline-flex"
        >
          <PanelRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
