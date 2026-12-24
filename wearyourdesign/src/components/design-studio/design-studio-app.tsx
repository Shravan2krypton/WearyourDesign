"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Layers,
  SlidersHorizontal,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import {
  Canvas,
  Circle,
  FabricImage,
  FabricObject,
  IText,
  Line,
  loadSVGFromString,
  Path,
  Pattern,
  Rect,
  Triangle,
  util,
} from "fabric";
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  buildMockupDataUrl,
  isDarkHex,
} from "@/components/design-studio/product-mockup";
import { StudioLeftSidebar } from "@/components/design-studio/studio-left-sidebar";
import { StudioPreviewModal } from "@/components/design-studio/studio-preview-modal";
import {
  StudioRightSidebar,
  type SelectedObjectState,
} from "@/components/design-studio/studio-right-sidebar";
import { StudioToolbar } from "@/components/design-studio/studio-toolbar";
import { useToast } from "@/components/ui/toast";
import {
  getStudioProductById,
  getStudioProductBySlug,
  STUDIO_PRODUCTS,
} from "@/data/studio-products";
import { useCart } from "@/features/cart/cart-context";
import { useSavedDesigns } from "@/features/designs/saved-designs-context";
import {
  renderGraphicSvg,
  STUDIO_GRAPHICS,
} from "@/lib/studio-graphics";
import { LogoMark } from "@/components/layout/logo";
import { cn } from "@/lib/utils";
import type {
  SavedCustomDesign,
  SavedStudioLayerMeta,
  StudioGraphicAsset,
  StudioPatternAsset,
  StudioProduct,
  StudioTemplateItem,
  StudioToolTab,
  StudioViewId,
} from "@/types/studio";

/* Logical canvas size matches the 4:5 (800×1000) product mockup aspect ratio. */
const CANVAS_W = 480;
const CANVAS_H = 600;
const SNAP_THRESHOLD = 6;
const MAX_HISTORY = 30;
const AUTOSAVE_KEY = "wyd-studio-autosave-v1";

type WydFabricObject = FabricObject & {
  wydId?: string;
  wydName?: string;
  wydKind?: "text" | "image" | "shape" | "group" | "pattern" | "other";
  wydCurved?: boolean;
  wydCurveAmount?: number;
};

FabricObject.customProperties = [
  ...(FabricObject.customProperties ?? []),
  "wydId",
  "wydName",
  "wydKind",
  "wydCurved",
  "wydCurveAmount",
];

function uid(prefix = "l"): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function sanitizeSvg(raw: string): string {
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/\son[a-z]+\s*=\s*["'][^"']*["']/gi, "")
    .replace(/javascript:/gi, "");
}

function buildCurvePath(width: number, curveAmount: number): Path {
  const half = Math.max(80, width * 0.65);
  const arch = curveAmount * 1.4;
  return new Path(`M ${-half} 0 Q 0 ${-arch} ${half} 0`, {
    visible: false,
    stroke: "transparent",
    fill: "transparent",
  });
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function triggerDownload(dataUrl: string, filename: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function DesignStudioInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { showToast } = useToast();
  const { addItem } = useCart();
  const { designs: savedDesigns, saveDesign, getDesignById, hydrated } =
    useSavedDesigns();

  const initialProductParam = searchParams.get("product");
  const initialDesignId = searchParams.get("designId");

  const defaultProduct = useMemo(() => {
    if (initialProductParam) {
      const match = getStudioProductBySlug(initialProductParam);
      if (match) return match;
    }
    return STUDIO_PRODUCTS[0];
  }, [initialProductParam]);

  const [designId, setDesignId] = useState<string>(() => initialDesignId ?? uid("des"));
  const [title, setTitle] = useState("Untitled Creation");
  const [product, setProduct] = useState<StudioProduct>(defaultProduct);
  const [activeViewId, setActiveViewId] = useState<StudioViewId>(defaultProduct.views[0].id);
  const [colorHex, setColorHex] = useState<string>(defaultProduct.colors[0].hex);
  const [colorLabel, setColorLabel] = useState<string>(defaultProduct.colors[0].label);
  const [size, setSize] = useState<string | undefined>(defaultProduct.sizes?.[2] ?? defaultProduct.sizes?.[0]);
  const [activeTab, setActiveTab] = useState<StudioToolTab>("products");

  const [zoom, setZoom] = useState(1);
  const [showGrid, setShowGrid] = useState(false);
  const [panMode, setPanMode] = useState(false);
  const [outsideWarning, setOutsideWarning] = useState(false);
  const [snapGuideX, setSnapGuideX] = useState(false);
  const [snapGuideY, setSnapGuideY] = useState(false);
  const [lastSavedLabel, setLastSavedLabel] = useState<string | null>(null);

  const [layers, setLayers] = useState<SavedStudioLayerMeta[]>([]);
  const [selected, setSelected] = useState<SelectedObjectState | null>(null);

  const [historyTick, setHistoryTick] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImages, setPreviewImages] = useState<Partial<Record<StudioViewId, string>>>({});

  /* Mobile / tablet drawer toggles */
  const [leftDrawerOpen, setLeftDrawerOpen] = useState(false);
  const [rightDrawerOpen, setRightDrawerOpen] = useState(false);

  const canvasElRef = useRef<HTMLCanvasElement | null>(null);
  const fabricRef = useRef<Canvas | null>(null);
  const viewDataRef = useRef<Partial<Record<StudioViewId, string>>>({});
  const historyRef = useRef<string[]>([]);
  const historyIndexRef = useRef<number>(-1);
  const isRestoringRef = useRef(false);
  const loadedDesignOnceRef = useRef<string | null>(null);
  const autosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeView = useMemo(
    () => product.views.find((v) => v.id === activeViewId) ?? product.views[0],
    [product, activeViewId],
  );

  const printZonePx = useMemo(() => {
    const z = activeView.printZone;
    return {
      left: z.x * CANVAS_W,
      top: z.y * CANVAS_H,
      width: z.width * CANVAS_W,
      height: z.height * CANVAS_H,
      cx: (z.x + z.width / 2) * CANVAS_W,
      cy: (z.y + z.height / 2) * CANVAS_H,
    };
  }, [activeView]);

  const printZoneRef = useRef(printZonePx);
  useEffect(() => {
    printZoneRef.current = printZonePx;
  }, [printZonePx]);

  const mockupDataUrl = useMemo(
    () => buildMockupDataUrl(product.id, activeView.id, colorHex),
    [product.id, activeView.id, colorHex],
  );

  const syncLayersAndSelection = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const objs = canvas.getObjects() as WydFabricObject[];
    const list: SavedStudioLayerMeta[] = objs
      .filter((o) => o.wydKind !== "pattern")
      .slice()
      .reverse()
      .map((o) => ({
        id: o.wydId ?? "",
        name: o.wydName ?? o.type ?? "Layer",
        type: o.wydKind ?? o.type ?? "object",
        visible: o.visible !== false,
        locked: Boolean(o.lockMovementX && o.lockMovementY),
        opacity: o.opacity ?? 1,
      }));
    setLayers(list);

    const active = canvas.getActiveObject() as WydFabricObject | undefined;
    if (!active || active.wydKind === "pattern") {
      setSelected(null);
    } else {
      const bound = active.getBoundingRect();
      const isText = active instanceof IText;
      setSelected({
        id: active.wydId ?? "",
        name: active.wydName ?? (isText ? "Text Layer" : "Object"),
        kind: active.wydKind ?? (isText ? "text" : "other"),
        x: active.left ?? 0,
        y: active.top ?? 0,
        width: bound.width,
        height: bound.height,
        angle: active.angle ?? 0,
        opacity: active.opacity ?? 1,
        fill: typeof active.fill === "string" ? active.fill : "#22201E",
        stroke: typeof active.stroke === "string" ? active.stroke : "",
        strokeWidth: active.strokeWidth ?? 0,
        flipX: Boolean(active.flipX),
        flipY: Boolean(active.flipY),
        locked: Boolean(active.lockMovementX && active.lockMovementY),
        text: isText ? active.text : undefined,
        fontFamily: isText ? active.fontFamily : undefined,
        fontSize: isText ? active.fontSize : undefined,
        fontWeight: isText ? String(active.fontWeight ?? "400") : undefined,
        fontStyle: isText ? String(active.fontStyle ?? "normal") : undefined,
        textAlign: isText ? active.textAlign : undefined,
        charSpacing: isText ? active.charSpacing : undefined,
        curved: isText ? Boolean((active as WydFabricObject).wydCurved) : undefined,
        curveAmount: isText ? ((active as WydFabricObject).wydCurveAmount ?? 28) : undefined,
      });
    }

    // Check printable safe-zone boundaries
    const z = printZoneRef.current;
    const out = objs.some((o) => {
      if (o.wydKind === "pattern" || o.visible === false) return false;
      const r = o.getBoundingRect();
      return (
        r.left < z.left - 2 ||
        r.top < z.top - 2 ||
        r.left + r.width > z.left + z.width + 2 ||
        r.top + r.height > z.top + z.height + 2
      );
    });
    setOutsideWarning(out);
  }, []);

  const pushHistory = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas || isRestoringRef.current) return;
    const snapshot = JSON.stringify(canvas.toJSON());
    const idx = historyIndexRef.current;
    const base = historyRef.current.slice(0, idx + 1);
    if (base[base.length - 1] === snapshot) return;
    base.push(snapshot);
    if (base.length > MAX_HISTORY) base.shift();
    historyRef.current = base;
    historyIndexRef.current = base.length - 1;
    viewDataRef.current[activeViewId] = snapshot;
    setHistoryTick((t) => t + 1);

    // Debounced local autosave
    if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
    autosaveTimerRef.current = setTimeout(() => {
      try {
        window.localStorage.setItem(
          AUTOSAVE_KEY,
          JSON.stringify({
            designId,
            title,
            studioProductId: product.id,
            colorHex,
            colorLabel,
            size,
            activeViewId,
            viewData: viewDataRef.current,
          }),
        );
        const now = new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
        });
        setLastSavedLabel(`Autosaved ${now}`);
      } catch {
        /* ignore quota issues */
      }
    }, 800);
  }, [activeViewId, colorHex, colorLabel, designId, product.id, size, title]);

  /* ---------------- INITIALIZE FABRIC.JS v7 CANVAS ---------------- */
  useEffect(() => {
    const el = canvasElRef.current;
    if (!el || fabricRef.current) return;

    const canvas = new Canvas(el, {
      width: CANVAS_W,
      height: CANVAS_H,
      backgroundColor: "transparent",
      preserveObjectStacking: true,
      selectionColor: "rgba(181, 139, 98, 0.14)",
      selectionBorderColor: "#B58B62",
      selectionLineWidth: 1.5,
    });
    fabricRef.current = canvas;

    // Seed initial empty history
    const emptyJson = JSON.stringify(canvas.toJSON());
    historyRef.current = [emptyJson];
    historyIndexRef.current = 0;

    // Snap-to-center alignment guides while moving
    canvas.on("object:moving", (ev) => {
      const obj = ev.target;
      if (!obj) return;
      const z = printZoneRef.current;
      const center = obj.getCenterPoint();
      let sx = false;
      let sy = false;
      if (Math.abs(center.x - z.cx) <= SNAP_THRESHOLD) {
        obj.set({ left: (obj.left ?? 0) + (z.cx - center.x) });
        sx = true;
      }
      if (Math.abs(center.y - z.cy) <= SNAP_THRESHOLD) {
        obj.set({ top: (obj.top ?? 0) + (z.cy - center.y) });
        sy = true;
      }
      setSnapGuideX(sx);
      setSnapGuideY(sy);
      syncLayersAndSelection();
    });

    canvas.on("mouse:up", () => {
      setSnapGuideX(false);
      setSnapGuideY(false);
    });

    canvas.on("object:scaling", syncLayersAndSelection);
    canvas.on("object:rotating", syncLayersAndSelection);
    canvas.on("selection:created", syncLayersAndSelection);
    canvas.on("selection:updated", syncLayersAndSelection);
    canvas.on("selection:cleared", syncLayersAndSelection);
    canvas.on("text:changed", () => {
      syncLayersAndSelection();
      pushHistory();
    });
    canvas.on("object:modified", () => {
      syncLayersAndSelection();
      pushHistory();
    });
    canvas.on("object:added", () => {
      syncLayersAndSelection();
      if (!isRestoringRef.current) pushHistory();
    });
    canvas.on("object:removed", () => {
      syncLayersAndSelection();
      if (!isRestoringRef.current) pushHistory();
    });

    return () => {
      if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
      canvas.dispose();
      fabricRef.current = null;
    };
  }, [pushHistory, syncLayersAndSelection]);

  /* ---------------- PAN MODE (Hand Tool) ---------------- */
  useEffect(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    canvas.selection = !panMode;
    canvas.defaultCursor = panMode ? "grab" : "default";

    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onDown = (opt: { e: Event }) => {
      if (!panMode) return;
      const ev = opt.e as MouseEvent;
      dragging = true;
      lastX = ev.clientX;
      lastY = ev.clientY;
    };
    const onMove = (opt: { e: Event }) => {
      if (!dragging || !panMode) return;
      const ev = opt.e as MouseEvent;
      canvas.relativePan({
        x: ev.clientX - lastX,
        y: ev.clientY - lastY,
      } as never);
      lastX = ev.clientX;
      lastY = ev.clientY;
    };
    const onUp = () => {
      dragging = false;
    };

    canvas.on("mouse:down", onDown);
    canvas.on("mouse:move", onMove);
    canvas.on("mouse:up", onUp);
    return () => {
      canvas.off("mouse:down", onDown);
      canvas.off("mouse:move", onMove);
      canvas.off("mouse:up", onUp);
    };
  }, [panMode]);

  /* Re-render when the host studio switches back to 2D mode — the editor
     now stays mounted (hidden) between switches, so Fabric needs a nudge. */
  useEffect(() => {
    const onActivate = () => fabricRef.current?.renderAll();
    window.addEventListener("wyd:studio-2d-activate", onActivate);
    return () => window.removeEventListener("wyd:studio-2d-activate", onActivate);
  }, []);

  /* ---------------- LOAD SAVED DESIGN BY URL ?designId=... ---------------- */
  const loadJsonIntoCanvas = useCallback(
    async (json: string | undefined) => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      isRestoringRef.current = true;
      canvas.clear();
      if (json) {
        try {
          await canvas.loadFromJSON(JSON.parse(json));
        } catch {
          /* ignore malformed snapshot */
        }
      }
      canvas.renderAll();
      historyRef.current = [JSON.stringify(canvas.toJSON())];
      historyIndexRef.current = 0;
      setHistoryTick((t) => t + 1);
      isRestoringRef.current = false;
      syncLayersAndSelection();
    },
    [syncLayersAndSelection],
  );

  const reopenSavedDesign = useCallback(
    async (design: SavedCustomDesign) => {
      const prod = getStudioProductById(design.studioProductId) ?? STUDIO_PRODUCTS[0];
      setDesignId(design.id);
      setTitle(design.title);
      setProduct(prod);
      setColorHex(design.colorHex);
      setColorLabel(design.colorLabel);
      setSize(design.size ?? prod.sizes?.[2] ?? prod.sizes?.[0]);
      viewDataRef.current = { ...design.viewData };
      const nextView = prod.views.some((v) => v.id === design.activeView)
        ? design.activeView
        : prod.views[0].id;
      setActiveViewId(nextView);
      await loadJsonIntoCanvas(design.viewData[nextView]);
      showToast(`Loaded "${design.title}"`, "info");
    },
    [loadJsonIntoCanvas, showToast],
  );

  useEffect(() => {
    if (!hydrated || !initialDesignId || loadedDesignOnceRef.current === initialDesignId) {
      return;
    }
    const found = getDesignById(initialDesignId);
    if (found) {
      loadedDesignOnceRef.current = initialDesignId;
      void reopenSavedDesign(found);
    }
  }, [hydrated, initialDesignId, getDesignById, reopenSavedDesign]);

  /* ---------------- SWITCH VIEW WITH PERSISTENCE ---------------- */
  const handleSwitchView = useCallback(
    async (nextViewId: StudioViewId) => {
      const canvas = fabricRef.current;
      if (!canvas || nextViewId === activeViewId) return;
      viewDataRef.current[activeViewId] = JSON.stringify(canvas.toJSON());
      setActiveViewId(nextViewId);
      await loadJsonIntoCanvas(viewDataRef.current[nextViewId]);
    },
    [activeViewId, loadJsonIntoCanvas],
  );

  /* ---------------- SWITCH PRODUCT ---------------- */
  const handleSelectProduct = useCallback(
    async (next: StudioProduct) => {
      const canvas = fabricRef.current;
      if (canvas) {
        viewDataRef.current[activeViewId] = JSON.stringify(canvas.toJSON());
      }
      setProduct(next);
      setSize(next.sizes?.[2] ?? next.sizes?.[0]);
      if (!next.colors.some((c) => c.hex.toLowerCase() === colorHex.toLowerCase())) {
        setColorHex(next.colors[0].hex);
        setColorLabel(next.colors[0].label);
      }
      const nextView = next.views.some((v) => v.id === activeViewId)
        ? activeViewId
        : next.views[0].id;
      setActiveViewId(nextView);
      await loadJsonIntoCanvas(viewDataRef.current[nextView]);
      setLeftDrawerOpen(false);
    },
    [activeViewId, colorHex, loadJsonIntoCanvas],
  );

  /* ---------------- UNDO / REDO ---------------- */
  const handleUndo = useCallback(async () => {
    const canvas = fabricRef.current;
    if (!canvas || historyIndexRef.current <= 0) return;
    isRestoringRef.current = true;
    historyIndexRef.current -= 1;
    const snap = historyRef.current[historyIndexRef.current];
    await canvas.loadFromJSON(JSON.parse(snap));
    canvas.renderAll();
    viewDataRef.current[activeViewId] = snap;
    isRestoringRef.current = false;
    setHistoryTick((t) => t + 1);
    syncLayersAndSelection();
  }, [activeViewId, syncLayersAndSelection]);

  const handleRedo = useCallback(async () => {
    const canvas = fabricRef.current;
    if (!canvas || historyIndexRef.current >= historyRef.current.length - 1) return;
    isRestoringRef.current = true;
    historyIndexRef.current += 1;
    const snap = historyRef.current[historyIndexRef.current];
    await canvas.loadFromJSON(JSON.parse(snap));
    canvas.renderAll();
    viewDataRef.current[activeViewId] = snap;
    isRestoringRef.current = false;
    setHistoryTick((t) => t + 1);
    syncLayersAndSelection();
  }, [activeViewId, syncLayersAndSelection]);

  /* ---------------- KEYBOARD SHORTCUTS ---------------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;
      if (inInput) return;

      const canvas = fabricRef.current;
      if (!canvas) return;
      const active = canvas.getActiveObject();

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) void handleRedo();
        else void handleUndo();
      } else if ((e.key === "Delete" || e.key === "Backspace") && active) {
        if (active instanceof IText && active.isEditing) return;
        e.preventDefault();
        canvas.remove(active);
        canvas.discardActiveObject();
        canvas.renderAll();
      } else if (active && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        if (e.key === "ArrowLeft") active.set({ left: (active.left ?? 0) - step });
        if (e.key === "ArrowRight") active.set({ left: (active.left ?? 0) + step });
        if (e.key === "ArrowUp") active.set({ top: (active.top ?? 0) - step });
        if (e.key === "ArrowDown") active.set({ top: (active.top ?? 0) + step });
        active.setCoords();
        canvas.renderAll();
        syncLayersAndSelection();
        pushHistory();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleRedo, handleUndo, pushHistory, syncLayersAndSelection]);

  /* ---------------- ZOOM CONTROLS ----------------
   * Zoom is a pure CSS transform on the shared canvas+mockup wrapper (see
   * JSX below) so artwork and product image always scale together around
   * the centre. Fabric's viewportTransform is deliberately left at identity —
   * setZoom() would scale around the top-left origin and desync the two. */
  const applyZoom = useCallback((next: number) => {
    setZoom(Math.max(0.6, Math.min(2.2, Number(next.toFixed(2)))));
  }, []);

  /* ---------------- ADD ELEMENTS ---------------- */
  const registerAndSelect = useCallback((obj: WydFabricObject) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    obj.set({
      cornerColor: "#FFFFFF",
      cornerStrokeColor: "#B58B62",
      borderColor: "#B58B62",
      cornerSize: 8,
      transparentCorners: false,
      cornerStyle: "circle",
    });
    canvas.add(obj);
    canvas.setActiveObject(obj);
    canvas.renderAll();
    syncLayersAndSelection();
    pushHistory();
  }, [pushHistory, syncLayersAndSelection]);

  const handleAddText = useCallback(
    (preset: "heading" | "subheading" | "body" | "italic" | "curved") => {
      const z = printZoneRef.current;
      const contrastFill = isDarkHex(colorHex) ? "#F6F1E9" : "#22201E";
      const cfg = {
        heading: { text: "ATELIER", fontSize: 32, fontFamily: '"Cormorant Garamond", Georgia, serif', fontWeight: "600", fontStyle: "normal", charSpacing: 100, curved: false },
        subheading: { text: "WEAR YOUR RULES", fontSize: 14, fontFamily: '"Inter", system-ui, sans-serif', fontWeight: "600", fontStyle: "normal", charSpacing: 220, curved: false },
        italic: { text: "Edition No. 04", fontSize: 24, fontFamily: '"Cormorant Garamond", Georgia, serif', fontWeight: "500", fontStyle: "italic", charSpacing: 20, curved: false },
        body: { text: "Crafted slowly in Jaipur", fontSize: 13, fontFamily: '"Inter", system-ui, sans-serif', fontWeight: "400", fontStyle: "normal", charSpacing: 40, curved: false },
        curved: { text: "DESIGN STUDIO", fontSize: 22, fontFamily: '"Inter", system-ui, sans-serif', fontWeight: "700", fontStyle: "normal", charSpacing: 140, curved: true },
      }[preset];

      const obj = new IText(cfg.text, {
        left: z.cx,
        top: z.cy,
        originX: "center",
        originY: "center",
        fontSize: cfg.fontSize,
        fontFamily: cfg.fontFamily,
        fontWeight: cfg.fontWeight,
        fontStyle: cfg.fontStyle as "normal" | "italic",
        fill: preset === "italic" ? "#B58B62" : contrastFill,
        charSpacing: cfg.charSpacing,
        textAlign: "center",
      }) as WydFabricObject;

      if (cfg.curved) {
        (obj as IText).set({ path: buildCurvePath(180, 28) });
      }
      obj.wydId = uid("txt");
      obj.wydName = cfg.text.slice(0, 18);
      obj.wydKind = "text";
      obj.wydCurved = cfg.curved;
      obj.wydCurveAmount = 28;
      registerAndSelect(obj);
      setLeftDrawerOpen(false);
    },
    [colorHex, registerAndSelect],
  );

  const handleAddShape = useCallback(
    (shape: "rect" | "rounded" | "circle" | "triangle" | "diamond" | "line") => {
      const z = printZoneRef.current;
      const stroke = isDarkHex(colorHex) ? "#F6F1E9" : "#22201E";
      let obj: WydFabricObject;
      if (shape === "circle") {
        obj = new Circle({ left: z.cx, top: z.cy, originX: "center", originY: "center", radius: 36, fill: "#B58B62", stroke, strokeWidth: 1.5 });
      } else if (shape === "triangle") {
        obj = new Triangle({ left: z.cx, top: z.cy, originX: "center", originY: "center", width: 72, height: 64, fill: "#B58B62", stroke, strokeWidth: 1.5 });
      } else if (shape === "diamond") {
        obj = new Rect({ left: z.cx, top: z.cy, originX: "center", originY: "center", width: 54, height: 54, angle: 45, fill: "#B58B62", stroke, strokeWidth: 1.5 });
      } else if (shape === "line") {
        obj = new Line([-55, 0, 55, 0], { left: z.cx, top: z.cy, originX: "center", originY: "center", stroke: "#B58B62", strokeWidth: 3 });
      } else {
        obj = new Rect({
          left: z.cx,
          top: z.cy,
          originX: "center",
          originY: "center",
          width: 88,
          height: 58,
          rx: shape === "rounded" ? 10 : 0,
          ry: shape === "rounded" ? 10 : 0,
          fill: "rgba(181, 139, 98, 0.25)",
          stroke,
          strokeWidth: 2,
        });
      }
      obj.wydId = uid("shp");
      obj.wydName = `${shape[0].toUpperCase()}${shape.slice(1)} Shape`;
      obj.wydKind = "shape";
      registerAndSelect(obj);
      setLeftDrawerOpen(false);
    },
    [colorHex, registerAndSelect],
  );

  const handleAddGraphic = useCallback(
    async (graphic: StudioGraphicAsset, customFill?: string, opts?: { rx?: number; ry?: number; rSize?: number }) => {
      const z = printZoneRef.current;
      const fill = customFill ?? (isDarkHex(colorHex) ? "#F6F1E9" : graphic.defaultFill);
      const svgMarkup = renderGraphicSvg(graphic.svg, fill);
      try {
        const res = await loadSVGFromString(svgMarkup);
        const valid = res.objects.filter((o): o is FabricObject => Boolean(o));
        if (!valid.length) return;
        const grouped = util.groupSVGElements(valid, res.options) as WydFabricObject;
        const targetSize = opts?.rSize ? opts.rSize * Math.min(z.width, z.height) : Math.min(z.width, z.height) * 0.45;
        const scale = targetSize / Math.max(grouped.width ?? 100, grouped.height ?? 100);
        grouped.set({
          left: opts?.rx !== undefined ? z.left + opts.rx * z.width : z.cx,
          top: opts?.ry !== undefined ? z.top + opts.ry * z.height : z.cy,
          originX: "center",
          originY: "center",
          scaleX: scale,
          scaleY: scale,
        });
        grouped.wydId = uid("gfx");
        grouped.wydName = graphic.name;
        grouped.wydKind = "group";
        registerAndSelect(grouped);
        if (!opts) setLeftDrawerOpen(false);
      } catch {
        showToast("Could not place graphic", "info");
      }
    },
    [colorHex, registerAndSelect, showToast],
  );

  const handleApplyPattern = useCallback(
    async (patternAsset: StudioPatternAsset) => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      // Remove existing pattern layer first
      const existing = (canvas.getObjects() as WydFabricObject[]).filter((o) => o.wydKind === "pattern");
      existing.forEach((o) => canvas.remove(o));

      const src =
        patternAsset.style === "image" && patternAsset.src
          ? patternAsset.src
          : `data:image/svg+xml;charset=utf-8,${encodeURIComponent(patternAsset.svgPattern ?? "")}`;

      try {
        const img = await loadHtmlImage(src);
        const z = printZoneRef.current;
        const rect = new Rect({
          left: z.left,
          top: z.top,
          width: z.width,
          height: z.height,
          fill: new Pattern({ source: img, repeat: "repeat" }),
          selectable: false,
          evented: false,
          opacity: 0.72,
        }) as WydFabricObject;
        rect.wydId = uid("pat");
        rect.wydName = patternAsset.name;
        rect.wydKind = "pattern";
        canvas.add(rect);
        canvas.sendObjectToBack(rect);
        canvas.renderAll();
        pushHistory();
        showToast(`Applied ${patternAsset.name} pattern`);
      } catch {
        showToast("Could not load pattern tile", "info");
      }
    },
    [pushHistory, showToast],
  );

  const handleClearPattern = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const existing = (canvas.getObjects() as WydFabricObject[]).filter((o) => o.wydKind === "pattern");
    existing.forEach((o) => canvas.remove(o));
    canvas.renderAll();
    pushHistory();
  }, [pushHistory]);

  const handleUploadFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = async () => {
        const result = typeof reader.result === "string" ? reader.result : "";
        if (!result) return;
        const z = printZoneRef.current;

        if (file.type === "image/svg+xml") {
          try {
            const raw = atob(result.split(",")[1] ?? "");
            const clean = sanitizeSvg(raw);
            const res = await loadSVGFromString(clean);
            const valid = res.objects.filter((o): o is FabricObject => Boolean(o));
            const grouped = util.groupSVGElements(valid, res.options) as WydFabricObject;
            const scale = (z.width * 0.55) / Math.max(grouped.width ?? 100, grouped.height ?? 100);
            grouped.set({ left: z.cx, top: z.cy, originX: "center", originY: "center", scaleX: scale, scaleY: scale });
            grouped.wydId = uid("svg");
            grouped.wydName = file.name.slice(0, 20);
            grouped.wydKind = "group";
            registerAndSelect(grouped);
            showToast("SVG artwork added");
          } catch {
            showToast("Could not parse SVG file", "info");
          }
          return;
        }

        try {
          const img = await FabricImage.fromURL(result);
          const scale = (z.width * 0.65) / Math.max(img.width ?? 200, img.height ?? 200);
          img.set({ left: z.cx, top: z.cy, originX: "center", originY: "center", scaleX: scale, scaleY: scale });
          const wydImg = img as WydFabricObject;
          wydImg.wydId = uid("img");
          wydImg.wydName = file.name.slice(0, 20);
          wydImg.wydKind = "image";
          registerAndSelect(wydImg);
          showToast("Image uploaded to canvas");
        } catch {
          showToast("Could not load image", "info");
        }
      };
      reader.readAsDataURL(file);
    },
    [registerAndSelect, showToast],
  );

  /* ---------------- APPLY TEMPLATE ---------------- */
  const handleApplyTemplate = useCallback(
    async (tpl: StudioTemplateItem) => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      isRestoringRef.current = true;
      canvas.clear();
      setColorHex(tpl.suggestedColor);
      setColorLabel(tpl.name);
      const z = printZoneRef.current;

      for (const item of tpl.objects) {
        if (item.kind === "text") {
          const t = new IText(item.text, {
            left: z.left + item.rx * z.width,
            top: z.top + item.ry * z.height,
            originX: "center",
            originY: "center",
            fontSize: item.fontSize,
            fontFamily: item.fontFamily,
            fontWeight: item.fontWeight ?? "500",
            fontStyle: item.fontStyle ?? "normal",
            fill: item.fill,
            charSpacing: item.charSpacing ?? 0,
            textAlign: item.textAlign ?? "center",
            angle: item.angle ?? 0,
          }) as WydFabricObject;
          if (item.curved) {
            (t as IText).set({ path: buildCurvePath(z.width * 0.9, item.curveAmount ?? 28) });
          }
          t.wydId = uid("txt");
          t.wydName = item.text.slice(0, 18);
          t.wydKind = "text";
          t.wydCurved = item.curved;
          t.wydCurveAmount = item.curveAmount ?? 28;
          canvas.add(t);
        } else if (item.kind === "line") {
          const w = item.rw * z.width;
          const line = new Line([-w / 2, 0, w / 2, 0], {
            left: z.left + item.rx * z.width,
            top: z.top + item.ry * z.height,
            originX: "center",
            originY: "center",
            stroke: item.stroke ?? "#B58B62",
            strokeWidth: item.strokeWidth ?? 2,
          }) as WydFabricObject;
          line.wydId = uid("ln");
          line.wydName = "Divider Line";
          line.wydKind = "shape";
          canvas.add(line);
        } else if (item.kind === "circle") {
          const c = new Circle({
            left: z.left + item.rx * z.width,
            top: z.top + item.ry * z.height,
            originX: "center",
            originY: "center",
            radius: (item.rw * Math.min(z.width, z.height)) / 2,
            fill: item.fill ?? "#E0D1BC",
            opacity: item.opacity ?? 1,
          }) as WydFabricObject;
          c.wydId = uid("crc");
          c.wydName = "Circle Accent";
          c.wydKind = "shape";
          canvas.add(c);
        } else if (item.kind === "graphic") {
          const g = STUDIO_GRAPHICS.find((x) => x.id === item.graphicId);
          if (g) {
            const svgMarkup = renderGraphicSvg(g.svg, item.fill ?? g.defaultFill);
            const res = await loadSVGFromString(svgMarkup);
            const valid = res.objects.filter((o): o is FabricObject => Boolean(o));
            const grouped = util.groupSVGElements(valid, res.options) as WydFabricObject;
            const targetSize = item.rSize * Math.min(z.width, z.height);
            const scale = targetSize / Math.max(grouped.width ?? 100, grouped.height ?? 100);
            grouped.set({
              left: z.left + item.rx * z.width,
              top: z.top + item.ry * z.height,
              originX: "center",
              originY: "center",
              scaleX: scale,
              scaleY: scale,
              opacity: item.opacity ?? 1,
              angle: item.angle ?? 0,
            });
            grouped.wydId = uid("gfx");
            grouped.wydName = g.name;
            grouped.wydKind = "group";
            canvas.add(grouped);
          }
        }
      }

      canvas.renderAll();
      isRestoringRef.current = false;
      setTitle(tpl.name);
      syncLayersAndSelection();
      pushHistory();
      setLeftDrawerOpen(false);
      showToast(`Applied template: ${tpl.name}`);
    },
    [pushHistory, showToast, syncLayersAndSelection],
  );

  /* ---------------- PROPERTY UPDATES ---------------- */
  const handleUpdateProp = useCallback(
    (patch: Partial<SelectedObjectState>) => {
      const canvas = fabricRef.current;
      const obj = canvas?.getActiveObject() as WydFabricObject | undefined;
      if (!canvas || !obj) return;

      if (patch.x !== undefined) obj.set({ left: patch.x });
      if (patch.y !== undefined) obj.set({ top: patch.y });
      if (patch.angle !== undefined) obj.set({ angle: patch.angle });
      if (patch.opacity !== undefined) obj.set({ opacity: patch.opacity });
      if (patch.flipX !== undefined) obj.set({ flipX: patch.flipX });
      if (patch.flipY !== undefined) obj.set({ flipY: patch.flipY });
      if (patch.fill !== undefined) obj.set({ fill: patch.fill });
      if (patch.stroke !== undefined) {
        obj.set({ stroke: patch.stroke, strokeWidth: obj.strokeWidth || 1.5 });
      }
      if (patch.width !== undefined && obj.width) {
        obj.set({ scaleX: patch.width / obj.width });
      }
      if (patch.height !== undefined && obj.height) {
        obj.set({ scaleY: patch.height / obj.height });
      }
      if (obj instanceof IText) {
        const wobj = obj as WydFabricObject;
        if (patch.text !== undefined) {
          obj.set({ text: patch.text });
          wobj.wydName = patch.text.slice(0, 18) || "Text";
        }
        if (patch.fontFamily !== undefined) obj.set({ fontFamily: patch.fontFamily });
        if (patch.fontSize !== undefined) obj.set({ fontSize: patch.fontSize });
        if (patch.fontWeight !== undefined) obj.set({ fontWeight: patch.fontWeight });
        if (patch.fontStyle !== undefined) obj.set({ fontStyle: patch.fontStyle as "normal" | "italic" });
        if (patch.textAlign !== undefined) obj.set({ textAlign: patch.textAlign });
        if (patch.charSpacing !== undefined) obj.set({ charSpacing: patch.charSpacing });
        if (patch.curved !== undefined || patch.curveAmount !== undefined) {
          const isCurved = patch.curved ?? wobj.wydCurved ?? false;
          const amt = patch.curveAmount ?? wobj.wydCurveAmount ?? 28;
          wobj.wydCurved = isCurved;
          wobj.wydCurveAmount = amt;
          obj.set({ path: isCurved ? buildCurvePath(Math.max(150, obj.width ?? 160), amt) : undefined });
        }
      }
      obj.setCoords();
      canvas.renderAll();
      syncLayersAndSelection();
      pushHistory();
    },
    [pushHistory, syncLayersAndSelection],
  );

  /* ---------------- IMAGE CROP & REMOVE LIGHT BG ---------------- */
  const handleCropImage = useCallback(
    (preset: "square" | "circle" | "reset") => {
      const canvas = fabricRef.current;
      const obj = canvas?.getActiveObject();
      if (!canvas || !(obj instanceof FabricImage)) return;
      const w = obj.width ?? 200;
      const h = obj.height ?? 200;
      const side = Math.min(w, h);
      if (preset === "reset") {
        obj.set({ clipPath: undefined });
      } else if (preset === "square") {
        obj.set({ clipPath: new Rect({ width: side, height: side, originX: "center", originY: "center" }) });
      } else {
        obj.set({ clipPath: new Circle({ radius: side / 2, originX: "center", originY: "center" }) });
      }
      canvas.renderAll();
      pushHistory();
      showToast(preset === "reset" ? "Crop cleared" : `Applied ${preset} crop`, "info");
    },
    [pushHistory, showToast],
  );

  const handleRemoveImageBg = useCallback(async () => {
    const canvas = fabricRef.current;
    const obj = canvas?.getActiveObject();
    if (!canvas || !(obj instanceof FabricImage)) return;
    const el = obj.getElement() as HTMLImageElement | HTMLCanvasElement;
    const off = document.createElement("canvas");
    off.width = el.width;
    off.height = el.height;
    const ctx = off.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(el, 0, 0);
    const imgData = ctx.getImageData(0, 0, off.width, off.height);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const lum = (r + g + b) / 3;
      if (lum > 240 && Math.abs(r - g) < 18 && Math.abs(g - b) < 18) {
        d[i + 3] = 0;
      } else if (lum > 224 && Math.abs(r - g) < 22 && Math.abs(g - b) < 22) {
        d[i + 3] = Math.round(((240 - lum) / 16) * d[i + 3]);
      }
    }
    ctx.putImageData(imgData, 0, 0);
    await obj.setSrc(off.toDataURL("image/png"));
    canvas.renderAll();
    pushHistory();
    showToast("Light background removed");
  }, [pushHistory, showToast]);

  /* ---------------- LAYER ACTIONS ---------------- */
  const findLayerObject = (id: string): WydFabricObject | undefined => {
    const canvas = fabricRef.current;
    if (!canvas) return undefined;
    return (canvas.getObjects() as WydFabricObject[]).find((o) => o.wydId === id);
  };

  const handleSelectLayer = (id: string) => {
    const canvas = fabricRef.current;
    const obj = findLayerObject(id);
    if (!canvas || !obj) return;
    canvas.setActiveObject(obj);
    canvas.renderAll();
    syncLayersAndSelection();
  };

  const handleRenameLayer = (id: string, name: string) => {
    const obj = findLayerObject(id);
    if (!obj) return;
    obj.wydName = name;
    syncLayersAndSelection();
    pushHistory();
  };

  const handleToggleLayerVisibility = (id: string) => {
    const canvas = fabricRef.current;
    const obj = findLayerObject(id);
    if (!canvas || !obj) return;
    obj.set({ visible: obj.visible === false });
    canvas.renderAll();
    syncLayersAndSelection();
    pushHistory();
  };

  const handleToggleLayerLock = (id: string) => {
    const canvas = fabricRef.current;
    const obj = findLayerObject(id);
    if (!canvas || !obj) return;
    const nextLocked = !(obj.lockMovementX && obj.lockMovementY);
    obj.set({
      lockMovementX: nextLocked,
      lockMovementY: nextLocked,
      lockScalingX: nextLocked,
      lockScalingY: nextLocked,
      lockRotation: nextLocked,
    });
    canvas.renderAll();
    syncLayersAndSelection();
    pushHistory();
  };

  const handleDuplicateLayer = async (id?: string) => {
    const canvas = fabricRef.current;
    const target = id ? findLayerObject(id) : (canvas?.getActiveObject() as WydFabricObject | undefined);
    if (!canvas || !target) return;
    const cloned = (await target.clone()) as WydFabricObject;
    cloned.set({ left: (target.left ?? 0) + 18, top: (target.top ?? 0) + 18 });
    cloned.wydId = uid("dup");
    cloned.wydName = `${target.wydName ?? "Layer"} copy`;
    cloned.wydKind = target.wydKind;
    cloned.wydCurved = target.wydCurved;
    cloned.wydCurveAmount = target.wydCurveAmount;
    registerAndSelect(cloned);
  };

  const handleDeleteLayer = (id?: string) => {
    const canvas = fabricRef.current;
    const target = id ? findLayerObject(id) : canvas?.getActiveObject();
    if (!canvas || !target) return;
    canvas.remove(target);
    canvas.discardActiveObject();
    canvas.renderAll();
    syncLayersAndSelection();
    pushHistory();
  };

  const handleMoveLayer = (id: string, dir: "up" | "down") => {
    const canvas = fabricRef.current;
    const obj = findLayerObject(id);
    if (!canvas || !obj) return;
    if (dir === "up") canvas.bringObjectForward(obj);
    else canvas.sendObjectBackwards(obj);
    canvas.renderAll();
    syncLayersAndSelection();
    pushHistory();
  };

  const handleArrange = (mode: "front" | "forward" | "backward" | "back") => {
    const canvas = fabricRef.current;
    const obj = canvas?.getActiveObject();
    if (!canvas || !obj) return;
    if (mode === "front") canvas.bringObjectToFront(obj);
    if (mode === "forward") canvas.bringObjectForward(obj);
    if (mode === "backward") canvas.sendObjectBackwards(obj);
    if (mode === "back") canvas.sendObjectToBack(obj);
    canvas.renderAll();
    syncLayersAndSelection();
    pushHistory();
  };

  /* ---------------- RENDER COMPOSITE & ARTWORK EXPORTS ---------------- */
  const renderCompositeForView = useCallback(
    async (viewId: StudioViewId, multiplier = 2): Promise<string> => {
      const width = CANVAS_W * multiplier;
      const height = CANVAS_H * multiplier;
      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const ctx = off.getContext("2d");
      if (!ctx) return "";

      ctx.fillStyle = "#F6F1E9";
      ctx.fillRect(0, 0, width, height);

      const mockupImg = await loadHtmlImage(buildMockupDataUrl(product.id, viewId, colorHex));
      ctx.drawImage(mockupImg, 0, 0, width, height);

      if (viewId === activeViewId && fabricRef.current) {
        const c = fabricRef.current;
        const prevVpt = c.viewportTransform ? [...c.viewportTransform] : null;
        c.discardActiveObject();
        c.setViewportTransform([1, 0, 0, 1, 0, 0]);
        c.renderAll();
        const artUrl = c.toDataURL({ format: "png", multiplier });
        if (prevVpt) c.setViewportTransform(prevVpt as never);
        c.renderAll();
        const artImg = await loadHtmlImage(artUrl);
        ctx.drawImage(artImg, 0, 0, width, height);
      } else if (viewDataRef.current[viewId]) {
        const tempEl = document.createElement("canvas");
        const temp = new Canvas(tempEl, { width: CANVAS_W, height: CANVAS_H, backgroundColor: "transparent" });
        await temp.loadFromJSON(JSON.parse(viewDataRef.current[viewId]!));
        temp.renderAll();
        const artImg = await loadHtmlImage(temp.toDataURL({ format: "png", multiplier }));
        ctx.drawImage(artImg, 0, 0, width, height);
        temp.dispose();
      }
      return off.toDataURL("image/png");
    },
    [activeViewId, colorHex, product.id],
  );

  const buildSavedSnapshot = useCallback(async (): Promise<SavedCustomDesign> => {
    const canvas = fabricRef.current;
    if (canvas) {
      viewDataRef.current[activeViewId] = JSON.stringify(canvas.toJSON());
    }
    const previews: Partial<Record<StudioViewId, string>> = {};
    for (const v of product.views) {
      previews[v.id] = await renderCompositeForView(v.id, 1);
    }
    return {
      id: designId,
      title: title.trim() || "Untitled Creation",
      studioProductId: product.id,
      productId: product.productId,
      productName: product.name,
      productSlug: product.slug,
      category: product.category,
      colorHex,
      colorLabel,
      size,
      basePrice: product.basePrice,
      customizationFee: product.customizationFee,
      totalPrice: product.basePrice + product.customizationFee,
      viewData: { ...viewDataRef.current },
      previews,
      activeView: activeViewId,
      hasElementsOutsideZone: outsideWarning,
      updatedAt: new Date().toISOString(),
    };
  }, [activeViewId, colorHex, colorLabel, designId, outsideWarning, product, renderCompositeForView, size, title]);

  const handleSaveDesign = useCallback(async () => {
    const snapshot = await buildSavedSnapshot();
    const ok = saveDesign(snapshot);
    setLastSavedLabel(ok ? "Saved to device" : "Saved (compact)");
    showToast(ok ? `Saved "${snapshot.title}"` : "Saved without thumbnail (storage full)");
  }, [buildSavedSnapshot, saveDesign, showToast]);

  const handlePreview = useCallback(async () => {
    const previews: Partial<Record<StudioViewId, string>> = {};
    for (const v of product.views) {
      previews[v.id] = await renderCompositeForView(v.id, 1.4);
    }
    setPreviewImages(previews);
    setPreviewOpen(true);
  }, [product.views, renderCompositeForView]);

  const handleExportComposite = useCallback(async () => {
    const url = await renderCompositeForView(activeViewId, 2);
    triggerDownload(url, `wyd-${product.slug}-${activeViewId}.png`);
    showToast("High-resolution mockup PNG exported");
  }, [activeViewId, product.slug, renderCompositeForView, showToast]);

  const handleExportTransparent = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const prevVpt = canvas.viewportTransform ? [...canvas.viewportTransform] : null;
    canvas.discardActiveObject();
    canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
    canvas.renderAll();
    const url = canvas.toDataURL({ format: "png", multiplier: 2 });
    if (prevVpt) canvas.setViewportTransform(prevVpt as never);
    canvas.renderAll();
    triggerDownload(url, `wyd-artwork-${product.slug}-${activeViewId}.png`);
    showToast("Transparent PNG artwork exported");
  }, [activeViewId, product.slug, showToast]);

  const handleExportJson = useCallback(async () => {
    const snapshot = await buildSavedSnapshot();
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    triggerDownload(url, `wyd-design-${designId}.json`);
    URL.revokeObjectURL(url);
    showToast("Design data JSON exported");
  }, [buildSavedSnapshot, designId, showToast]);

  const handleAddToCart = useCallback(async () => {
    const snapshot = await buildSavedSnapshot();
    saveDesign(snapshot);
    addItem(product.productId, 1, {
      customDesignId: snapshot.id,
      designTitle: snapshot.title,
      designPreview: snapshot.previews[snapshot.activeView] ?? snapshot.previews.front,
      colorLabel: snapshot.colorLabel,
      colorHex: snapshot.colorHex,
      size: snapshot.size,
      customizationFee: snapshot.customizationFee,
    });
    showToast(`Added "${snapshot.title}" to your shopping bag`);
    router.push("/cart");
  }, [addItem, buildSavedSnapshot, product.productId, router, saveDesign, showToast]);

  const handleReset = useCallback(async () => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    canvas.clear();
    canvas.renderAll();
    delete viewDataRef.current[activeViewId];
    setOutsideWarning(false);
    setSelected(null);
    pushHistory();
    showToast("Canvas cleared", "info");
  }, [activeViewId, pushHistory, showToast]);

  const canUndo = historyIndexRef.current > 0;
  const canRedo = historyIndexRef.current < historyRef.current.length - 1;
  void historyTick;

  return (
    <div className="flex h-[calc(100vh-var(--announcement-height))] min-h-[640px] flex-col overflow-hidden bg-ivory">
      <StudioToolbar
        title={title}
        onTitleChange={setTitle}
        totalPrice={product.basePrice + product.customizationFee}
        canUndo={canUndo}
        canRedo={canRedo}
        zoom={zoom}
        showGrid={showGrid}
        panMode={panMode}
        lastSavedLabel={lastSavedLabel}
        onUndo={() => void handleUndo()}
        onRedo={() => void handleRedo()}
        onZoomIn={() => applyZoom(zoom + 0.15)}
        onZoomOut={() => applyZoom(zoom - 0.15)}
        onZoomFit={() => applyZoom(1)}
        onToggleGrid={() => setShowGrid((g) => !g)}
        onTogglePanMode={() => setPanMode((p) => !p)}
        onSave={() => void handleSaveDesign()}
        onPreview={() => void handlePreview()}
        onReset={() => void handleReset()}
        onExportComposite={() => void handleExportComposite()}
        onExportTransparent={handleExportTransparent}
        onExportJson={() => void handleExportJson()}
        onAddToCart={() => void handleAddToCart()}
      />

      {/* Main 3-Column Studio Workspace */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Desktop Left Sidebar */}
        <div className="hidden h-full lg:flex">
          <StudioLeftSidebar
            activeTab={activeTab}
            onTabChange={setActiveTab}
            selectedProduct={product}
            selectedColorHex={colorHex}
            onSelectProduct={(p) => void handleSelectProduct(p)}
            onSelectColor={(hex, label) => {
              setColorHex(hex);
              setColorLabel(label);
            }}
            onAddText={handleAddText}
            onAddShape={handleAddShape}
            onAddGraphic={(g) => void handleAddGraphic(g)}
            onApplyPattern={(pat) => void handleApplyPattern(pat)}
            onClearPattern={handleClearPattern}
            onUploadFile={handleUploadFile}
            onApplyTemplate={(tpl) => void handleApplyTemplate(tpl)}
            onStartBlank={() => void handleReset()}
            layers={layers}
            selectedLayerId={selected?.id ?? null}
            onSelectLayer={handleSelectLayer}
            onRenameLayer={handleRenameLayer}
            onToggleLayerVisibility={handleToggleLayerVisibility}
            onToggleLayerLock={handleToggleLayerLock}
            onDuplicateLayer={(id) => void handleDuplicateLayer(id)}
            onDeleteLayer={handleDeleteLayer}
            onMoveLayer={handleMoveLayer}
          />
        </div>

        {/* Center Canvas Stage */}
        <main className="relative flex min-w-0 flex-1 flex-col items-center justify-between overflow-hidden bg-[#ECE5D9] p-4 sm:p-6">
          {/* Top view switcher & outside-zone warning */}
          <div className="z-10 flex w-full flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1 rounded-sm border border-border bg-surface p-0.5 shadow-subtle">
              {product.views.map((view) => (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => void handleSwitchView(view.id)}
                  className={cn(
                    "rounded-sm px-3 py-1.5 text-xs font-medium transition-colors",
                    activeView.id === view.id
                      ? "bg-contrast text-ivory"
                      : "text-warm-grey hover:text-espresso",
                  )}
                >
                  {view.label}
                </button>
              ))}
            </div>

            {outsideWarning ? (
              <div className="inline-flex items-center gap-1.5 rounded-sm border border-amber-400 bg-amber-50 px-3 py-1.5 text-[11px] font-medium text-amber-900 shadow-subtle">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Design extends outside printable zone
              </div>
            ) : (
              <div className="hidden items-center gap-1.5 rounded-sm border border-border bg-surface/90 px-3 py-1.5 text-[11px] text-warm-grey sm:inline-flex">
                <Sparkles className="h-3.5 w-3.5 text-sand" aria-hidden="true" />
                {activeView.printZone.label} · {activeView.printZone.dimensionsLabel}
              </div>
            )}
          </div>

          {/* Interactive Fabric.js Canvas Wrapper */}
          <div className="relative flex flex-1 items-center justify-center overflow-auto py-3">
            <div
              className="relative overflow-hidden rounded-md border border-border bg-ivory shadow-card"
              style={{
                width: `${CANVAS_W}px`,
                height: `${CANVAS_H}px`,
                maxWidth: "min(480px, calc(100vw - 2rem))",
                aspectRatio: "4 / 5",
              }}
            >
              {/* Shared zoom layer — mockup, guides and Fabric canvas scale
                  together around the centre so they never desync. */}
              <div
                className="absolute inset-0"
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: "center center",
                }}
              >
              {/* Dynamic color-tinted product mockup backdrop — runtime data URL,
                  next/image cannot optimize data URLs so a plain img is correct. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={mockupDataUrl}
                alt={`${product.name} ${activeView.label} view`}
                draggable={false}
                className="pointer-events-none absolute inset-0 h-full w-full select-none object-contain"
              />

              {/* Toggleable grid overlay */}
              {showGrid ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-45"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, rgba(34,32,30,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,32,30,0.12) 1px, transparent 1px)",
                    backgroundSize: "24px 24px",
                  }}
                />
              ) : null}

              {/* Snap-to-center guides */}
              {snapGuideX ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 top-0 w-px bg-sand"
                  style={{ left: `${(printZonePx.cx / CANVAS_W) * 100}%` }}
                />
              ) : null}
              {snapGuideY ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 right-0 h-px bg-sand"
                  style={{ top: `${(printZonePx.cy / CANVAS_H) * 100}%` }}
                />
              ) : null}

              {/* Printable safe zone dashed guide */}
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute rounded-[2px] border border-dashed transition-colors",
                  outsideWarning ? "border-amber-600 bg-amber-500/5" : "border-sand/85",
                )}
                style={{
                  left: `${(printZonePx.left / CANVAS_W) * 100}%`,
                  top: `${(printZonePx.top / CANVAS_H) * 100}%`,
                  width: `${(printZonePx.width / CANVAS_W) * 100}%`,
                  height: `${(printZonePx.height / CANVAS_H) * 100}%`,
                }}
              />

              {/* Live Fabric Canvas */}
              <div className="relative z-10 h-full w-full">
                <canvas ref={canvasElRef} />
              </div>
              </div>
            </div>
          </div>

          {/* Mobile Drawer Trigger Bar */}
          <div className="flex w-full items-center justify-between gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setLeftDrawerOpen(true)}
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-sm border border-border bg-surface text-xs font-medium text-espresso shadow-subtle"
            >
              <Wrench className="h-4 w-4 text-sand" aria-hidden="true" />
              Tools &amp; Products
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("layers");
                setLeftDrawerOpen(true);
              }}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-sm border border-border bg-surface px-3.5 text-xs font-medium text-espresso shadow-subtle"
            >
              <Layers className="h-4 w-4" aria-hidden="true" />
              {layers.length}
            </button>
            <button
              type="button"
              onClick={() => setRightDrawerOpen(true)}
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-sm border border-border bg-surface text-xs font-medium text-espresso shadow-subtle"
            >
              <SlidersHorizontal className="h-4 w-4 text-sand" aria-hidden="true" />
              Properties
            </button>
          </div>
        </main>

        {/* Desktop Right Sidebar */}
        <div className="hidden h-full lg:flex">
          <StudioRightSidebar
            selected={selected}
            product={product}
            activeView={activeView}
            selectedColorHex={colorHex}
            selectedColorLabel={colorLabel}
            selectedSize={size}
            savedDesigns={savedDesigns}
            onSelectSize={setSize}
            onUpdateProp={handleUpdateProp}
            onCenterObject={() =>
              handleUpdateProp({ x: printZonePx.cx, y: printZonePx.cy })
            }
            onArrange={handleArrange}
            onDuplicate={() => void handleDuplicateLayer()}
            onDelete={() => handleDeleteLayer()}
            onCropImage={handleCropImage}
            onRemoveImageBg={() => void handleRemoveImageBg()}
            onReopenDesign={(d) => void reopenSavedDesign(d)}
          />
        </div>

        {/* Mobile Left Drawer */}
        {leftDrawerOpen ? (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="relative flex h-full w-full max-w-sm bg-surface shadow-card">
              <button
                type="button"
                onClick={() => setLeftDrawerOpen(false)}
                aria-label="Close tools drawer"
                className="absolute right-2 top-2 z-10 inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border bg-surface text-espresso"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
              <StudioLeftSidebar
                activeTab={activeTab}
                onTabChange={setActiveTab}
                selectedProduct={product}
                selectedColorHex={colorHex}
                onSelectProduct={(p) => void handleSelectProduct(p)}
                onSelectColor={(hex, label) => {
                  setColorHex(hex);
                  setColorLabel(label);
                }}
                onAddText={handleAddText}
                onAddShape={handleAddShape}
                onAddGraphic={(g) => void handleAddGraphic(g)}
                onApplyPattern={(pat) => void handleApplyPattern(pat)}
                onClearPattern={handleClearPattern}
                onUploadFile={handleUploadFile}
                onApplyTemplate={(tpl) => void handleApplyTemplate(tpl)}
                onStartBlank={() => void handleReset()}
                layers={layers}
                selectedLayerId={selected?.id ?? null}
                onSelectLayer={handleSelectLayer}
                onRenameLayer={handleRenameLayer}
                onToggleLayerVisibility={handleToggleLayerVisibility}
                onToggleLayerLock={handleToggleLayerLock}
                onDuplicateLayer={(id) => void handleDuplicateLayer(id)}
                onDeleteLayer={handleDeleteLayer}
                onMoveLayer={handleMoveLayer}
              />
            </div>
            <div
              className="flex-1 bg-contrast/40"
              onClick={() => setLeftDrawerOpen(false)}
              aria-hidden="true"
            />
          </div>
        ) : null}

        {/* Mobile Right Drawer */}
        {rightDrawerOpen ? (
          <div className="fixed inset-0 z-50 flex justify-end lg:hidden">
            <div
              className="flex-1 bg-contrast/40"
              onClick={() => setRightDrawerOpen(false)}
              aria-hidden="true"
            />
            <div className="relative flex h-full w-full max-w-xs bg-surface shadow-card">
              <button
                type="button"
                onClick={() => setRightDrawerOpen(false)}
                aria-label="Close properties drawer"
                className="absolute right-2 top-2 z-10 inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border bg-surface text-espresso"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
              <StudioRightSidebar
                selected={selected}
                product={product}
                activeView={activeView}
                selectedColorHex={colorHex}
                selectedColorLabel={colorLabel}
                selectedSize={size}
                savedDesigns={savedDesigns}
                onSelectSize={setSize}
                onUpdateProp={handleUpdateProp}
                onCenterObject={() =>
                  handleUpdateProp({ x: printZonePx.cx, y: printZonePx.cy })
                }
                onArrange={handleArrange}
                onDuplicate={() => void handleDuplicateLayer()}
                onDelete={() => handleDeleteLayer()}
                onCropImage={handleCropImage}
                onRemoveImageBg={() => void handleRemoveImageBg()}
                onReopenDesign={(d) => {
                  setRightDrawerOpen(false);
                  void reopenSavedDesign(d);
                }}
              />
            </div>
          </div>
        ) : null}
      </div>

      <StudioPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={title}
        product={product}
        colorLabel={colorLabel}
        colorHex={colorHex}
        size={size}
        previews={previewImages}
        onExportComposite={() => void handleExportComposite()}
        onAddToCart={() => void handleAddToCart()}
      />
    </div>
  );
}

export function DesignStudioApp() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 bg-ivory text-sm text-warm-grey">
          <LogoMark className="h-12 w-12 animate-pulse" />
          <span>Loading WYD Design Studio…</span>
        </div>
      }
    >
      <DesignStudioInner />
    </Suspense>
  );
}
