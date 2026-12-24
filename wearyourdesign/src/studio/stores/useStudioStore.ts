"use client";

import { create } from "zustand";

import {
  FABRIC_PRESETS,
  GARMENT_CATEGORY_CONFIGS,
  inferGarmentCategory,
} from "@/studio/config/product-configs";
import { useHistoryStore } from "@/studio/stores/useHistoryStore";
import type {
  CameraPreset,
  ComponentMaterialState,
  FabricType,
  StudioCameraState,
  StudioGarmentCategory,
  StudioLayer,
  StudioLayerType,
  StudioRightTab,
  StudioWorkspaceMode,
} from "@/studio/types";
import type { Product } from "@/types";

function uid(prefix = "lyr"): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function buildDefaultMaterials(
  category: StudioGarmentCategory,
): Record<string, ComponentMaterialState> {
  const cfg = GARMENT_CATEGORY_CONFIGS[category];
  const map: Record<string, ComponentMaterialState> = {};
  for (const comp of cfg.components) {
    const preset = FABRIC_PRESETS[comp.defaultFabric];
    map[comp.id] = {
      componentId: comp.id,
      colorHex: comp.defaultColorHex,
      fabric: comp.defaultFabric,
      roughness: preset.roughness,
      metalness: preset.metalness,
      normalIntensity: preset.bumpScale,
    };
  }
  return map;
}

function buildBaseLayer(category: StudioGarmentCategory): StudioLayer {
  const cfg = GARMENT_CATEGORY_CONFIGS[category];
  const firstComp = cfg.components[0];
  const firstZone = cfg.placementZones[0];
  return {
    id: "base-fabric-layer",
    name: `${firstComp?.label ?? "Body"} Base Fabric`,
    type: "base-fabric",
    visible: true,
    locked: false,
    opacity: 1,
    componentId: firstComp?.id ?? "body",
    placementZoneId: firstZone?.id ?? "front",
    x: 0,
    y: 0,
    scale: 1,
    rotation: 0,
    colorHex: firstComp?.defaultColorHex ?? "#F6F1E9",
  };
}

export type SaveStatus = "saved" | "unsaved" | "saving";

interface StudioStoreState {
  // Session & Workspace
  projectId: string;
  projectName: string;
  saveStatus: SaveStatus;
  workspaceMode: StudioWorkspaceMode;
  rightTab: StudioRightTab;
  leftCollapsed: boolean;
  rightCollapsed: boolean;

  // Catalog & Product
  catalogProducts: Product[];
  catalogLoading: boolean;
  selectedCategory: StudioGarmentCategory;
  selectedProduct: Product | null;
  selectedSize: string | undefined;
  selectedComponentId: string;
  selectedPlacementZoneId: string;

  // Materials & Colors
  componentMaterials: Record<string, ComponentMaterialState>;
  recentColors: string[];

  // Layers
  layers: StudioLayer[];
  selectedLayerId: string | null;

  // Camera
  camera: StudioCameraState;

  // Actions
  setProjectId: (id: string) => void;
  setProjectName: (name: string) => void;
  setSaveStatus: (status: SaveStatus) => void;
  setWorkspaceMode: (mode: StudioWorkspaceMode) => void;
  setRightTab: (tab: StudioRightTab) => void;
  toggleLeftSidebar: () => void;
  toggleRightSidebar: () => void;

  setCatalogProducts: (products: Product[]) => void;
  setCatalogLoading: (loading: boolean) => void;
  selectCategory: (category: StudioGarmentCategory) => void;
  selectProduct: (product: Product) => void;
  setSelectedSize: (size: string) => void;
  selectComponent: (componentId: string) => void;
  selectPlacementZone: (zoneId: string) => void;

  setComponentColor: (componentId: string, hex: string) => void;
  setComponentFabric: (componentId: string, fabric: FabricType) => void;
  setComponentMaterialProps: (
    componentId: string,
    patch: Partial<Pick<ComponentMaterialState, "roughness" | "metalness" | "normalIntensity">>,
  ) => void;

  addLayer: (input: {
    name: string;
    type: StudioLayerType;
    textContent?: string;
    fontFamily?: string;
    colorHex?: string;
    assetUrl?: string;
    assetName?: string;
  }) => string;
  selectLayer: (id: string | null) => void;
  renameLayer: (id: string, name: string) => void;
  toggleLayerVisibility: (id: string) => void;
  toggleLayerLock: (id: string) => void;
  duplicateLayer: (id: string) => void;
  deleteLayer: (id: string) => void;
  reorderLayer: (id: string, direction: "up" | "down") => void;
  updateLayer: (id: string, patch: Partial<StudioLayer>, recordHistory?: boolean) => void;

  setCameraPreset: (preset: CameraPreset) => void;
  zoomCamera: (delta: number) => void;
  resetCamera: () => void;
  toggleGrid: () => void;
  toggleAutoRotate: () => void;

  performUndo: () => void;
  performRedo: () => void;
}

const DEFAULT_CAT: StudioGarmentCategory = "t-shirts";

export const useStudioStore = create<StudioStoreState>((set, get) => {
  const pushSnap = () => {
    const { componentMaterials, layers } = get();
    useHistoryStore.getState().push({ componentMaterials, layers });
  };

  return {
    projectId: uid("proj"),
    projectName: "Untitled Studio Project",
    saveStatus: "saved",
    workspaceMode: "3d",
    rightTab: "layers",
    leftCollapsed: false,
    rightCollapsed: false,

    catalogProducts: [],
    catalogLoading: true,
    selectedCategory: DEFAULT_CAT,
    selectedProduct: null,
    selectedSize: undefined,
    selectedComponentId: GARMENT_CATEGORY_CONFIGS[DEFAULT_CAT].components[0].id,
    selectedPlacementZoneId: GARMENT_CATEGORY_CONFIGS[DEFAULT_CAT].placementZones[0].id,

    componentMaterials: buildDefaultMaterials(DEFAULT_CAT),
    recentColors: ["#F6F1E9", "#282725", "#B58B62", "#6F7863", "#4D5F70"],

    layers: [buildBaseLayer(DEFAULT_CAT)],
    selectedLayerId: "base-fabric-layer",

    camera: {
      preset: "perspective",
      zoom: 1,
      showGrid: true,
      autoRotate: false,
      resetNonce: 0,
    },

    setProjectId: (projectId) => set({ projectId }),
    setProjectName: (projectName) => set({ projectName, saveStatus: "unsaved" }),
    setSaveStatus: (saveStatus) => set({ saveStatus }),
    setWorkspaceMode: (workspaceMode) => set({ workspaceMode }),
    setRightTab: (rightTab) => set({ rightTab }),
    toggleLeftSidebar: () => set((s) => ({ leftCollapsed: !s.leftCollapsed })),
    toggleRightSidebar: () => set((s) => ({ rightCollapsed: !s.rightCollapsed })),

    setCatalogProducts: (catalogProducts) => set({ catalogProducts, catalogLoading: false }),
    setCatalogLoading: (catalogLoading) => set({ catalogLoading }),

    selectCategory: (category) => {
      const cfg = GARMENT_CATEGORY_CONFIGS[category];
      const matching = get().catalogProducts.find(
        (p) => inferGarmentCategory(p) === category,
      );
      useHistoryStore.getState().clear();
      set({
        selectedCategory: category,
        selectedProduct: matching ?? null,
        selectedSize: matching?.sizes?.[0],
        selectedComponentId: cfg.components[0].id,
        selectedPlacementZoneId: cfg.placementZones[0].id,
        componentMaterials: buildDefaultMaterials(category),
        layers: [buildBaseLayer(category)],
        selectedLayerId: "base-fabric-layer",
        saveStatus: "unsaved",
      });
    },

    selectProduct: (product) => {
      const category = inferGarmentCategory(product);
      const cfg = GARMENT_CATEGORY_CONFIGS[category];
      useHistoryStore.getState().clear();
      set({
        selectedCategory: category,
        selectedProduct: product,
        selectedSize: product.sizes?.[2] ?? product.sizes?.[0],
        selectedComponentId: cfg.components[0].id,
        selectedPlacementZoneId: cfg.placementZones[0].id,
        componentMaterials: buildDefaultMaterials(category),
        layers: [buildBaseLayer(category)],
        selectedLayerId: "base-fabric-layer",
        saveStatus: "unsaved",
      });
    },

    setSelectedSize: (selectedSize) => set({ selectedSize, saveStatus: "unsaved" }),
    selectComponent: (selectedComponentId) => set({ selectedComponentId }),
    selectPlacementZone: (selectedPlacementZoneId) => set({ selectedPlacementZoneId }),

    setComponentColor: (componentId, hex) => {
      pushSnap();
      set((state) => {
        const current = state.componentMaterials[componentId];
        if (!current) return state;
        const nextRecent = [
          hex.toUpperCase(),
          ...state.recentColors.filter((c) => c.toUpperCase() !== hex.toUpperCase()),
        ].slice(0, 8);
        return {
          componentMaterials: {
            ...state.componentMaterials,
            [componentId]: { ...current, colorHex: hex },
          },
          recentColors: nextRecent,
          saveStatus: "unsaved",
        };
      });
    },

    setComponentFabric: (componentId, fabric) => {
      pushSnap();
      const preset = FABRIC_PRESETS[fabric];
      set((state) => {
        const current = state.componentMaterials[componentId];
        if (!current) return state;
        return {
          componentMaterials: {
            ...state.componentMaterials,
            [componentId]: {
              ...current,
              fabric,
              roughness: preset.roughness,
              metalness: preset.metalness,
              normalIntensity: preset.bumpScale,
            },
          },
          saveStatus: "unsaved",
        };
      });
    },

    setComponentMaterialProps: (componentId, patch) => {
      pushSnap();
      set((state) => {
        const current = state.componentMaterials[componentId];
        if (!current) return state;
        return {
          componentMaterials: {
            ...state.componentMaterials,
            [componentId]: { ...current, ...patch },
          },
          saveStatus: "unsaved",
        };
      });
    },

    addLayer: (input) => {
      pushSnap();
      const id = uid("lyr");
      const { selectedComponentId, selectedPlacementZoneId } = get();
      const nextLayer: StudioLayer = {
        id,
        name: input.name,
        type: input.type,
        visible: true,
        locked: false,
        opacity: 1,
        componentId: selectedComponentId,
        placementZoneId: selectedPlacementZoneId,
        x: 0,
        y: 0,
        scale: 1,
        rotation: 0,
        textContent: input.textContent,
        fontFamily: input.fontFamily,
        colorHex: input.colorHex,
        assetUrl: input.assetUrl,
        assetName: input.assetName,
      };
      set((state) => ({
        layers: [nextLayer, ...state.layers],
        selectedLayerId: id,
        saveStatus: "unsaved",
      }));
      return id;
    },

    selectLayer: (selectedLayerId) => set({ selectedLayerId }),

    renameLayer: (id, name) => {
      pushSnap();
      set((state) => ({
        layers: state.layers.map((l) => (l.id === id ? { ...l, name } : l)),
        saveStatus: "unsaved",
      }));
    },

    toggleLayerVisibility: (id) => {
      pushSnap();
      set((state) => ({
        layers: state.layers.map((l) =>
          l.id === id ? { ...l, visible: !l.visible } : l,
        ),
        saveStatus: "unsaved",
      }));
    },

    toggleLayerLock: (id) => {
      pushSnap();
      set((state) => ({
        layers: state.layers.map((l) =>
          l.id === id ? { ...l, locked: !l.locked } : l,
        ),
        saveStatus: "unsaved",
      }));
    },

    duplicateLayer: (id) => {
      const target = get().layers.find((l) => l.id === id);
      if (!target) return;
      pushSnap();
      const copy: StudioLayer = {
        ...target,
        id: uid("lyr"),
        name: `${target.name} Copy`,
        x: Number((target.x + 0.08).toFixed(2)),
        y: Number((target.y - 0.08).toFixed(2)),
      };
      set((state) => ({
        layers: [copy, ...state.layers],
        selectedLayerId: copy.id,
        saveStatus: "unsaved",
      }));
    },

    deleteLayer: (id) => {
      if (id === "base-fabric-layer") return;
      pushSnap();
      set((state) => ({
        layers: state.layers.filter((l) => l.id !== id),
        selectedLayerId:
          state.selectedLayerId === id ? state.layers[0]?.id ?? null : state.selectedLayerId,
        saveStatus: "unsaved",
      }));
    },

    reorderLayer: (id, direction) => {
      const list = [...get().layers];
      const idx = list.findIndex((l) => l.id === id);
      if (idx === -1) return;
      const targetIdx = direction === "up" ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= list.length) return;
      pushSnap();
      const [item] = list.splice(idx, 1);
      list.splice(targetIdx, 0, item);
      set({ layers: list, saveStatus: "unsaved" });
    },

    updateLayer: (id, patch, recordHistory = false) => {
      if (recordHistory) pushSnap();
      set((state) => ({
        layers: state.layers.map((l) => (l.id === id ? { ...l, ...patch } : l)),
        saveStatus: "unsaved",
      }));
    },

    setCameraPreset: (preset) =>
      set((state) => ({
        camera: { ...state.camera, preset, resetNonce: state.camera.resetNonce + 1 },
      })),
    zoomCamera: (delta) =>
      set((state) => ({
        camera: {
          ...state.camera,
          zoom: Math.max(0.5, Math.min(2.4, Number((state.camera.zoom + delta).toFixed(2)))),
        },
      })),
    resetCamera: () =>
      set((state) => ({
        camera: {
          ...state.camera,
          preset: "perspective",
          zoom: 1,
          resetNonce: state.camera.resetNonce + 1,
        },
      })),
    toggleGrid: () =>
      set((state) => ({
        camera: { ...state.camera, showGrid: !state.camera.showGrid },
      })),
    toggleAutoRotate: () =>
      set((state) => ({
        camera: { ...state.camera, autoRotate: !state.camera.autoRotate },
      })),

    performUndo: () => {
      const { componentMaterials, layers } = get();
      const restored = useHistoryStore.getState().undo({ componentMaterials, layers });
      if (!restored) return;
      set({
        componentMaterials: restored.componentMaterials,
        layers: restored.layers,
        saveStatus: "unsaved",
      });
    },

    performRedo: () => {
      const { componentMaterials, layers } = get();
      const restored = useHistoryStore.getState().redo({ componentMaterials, layers });
      if (!restored) return;
      set({
        componentMaterials: restored.componentMaterials,
        layers: restored.layers,
        saveStatus: "unsaved",
      });
    },
  };
});
