import type { Product, ProductCategory } from "@/types";

export type StudioGarmentCategory =
  | "polo-shirts"
  | "t-shirts"
  | "hoodies"
  | "sweatshirts"
  | "jackets"
  | "womens-tops"
  | "jeans-trousers"
  | "bags"
  | "accessories";

export type FabricType =
  | "pique-knit"
  | "jersey"
  | "interlock"
  | "rib-knit"
  | "oxford"
  | "cotton"
  | "polyester"
  | "denim"
  | "linen"
  | "leather"
  | "brass-metal";

export interface FabricPreset {
  id: FabricType;
  label: string;
  description: string;
  roughness: number;
  metalness: number;
  bumpScale: number;
}

export interface GarmentComponentConfig {
  id: string;
  label: string;
  defaultColorHex: string;
  defaultFabric: FabricType;
  customizable: boolean;
}

export interface UVPlacementZone {
  id: string;
  label: string;
  description: string;
  maxWidthCm: number;
  maxHeightCm: number;
  /** Normalized UV center & scale for 3D decal projection. */
  uvCenter: [number, number];
  uvScale: [number, number];
}

export interface GarmentCategoryConfig {
  id: StudioGarmentCategory;
  label: string;
  storeCategory: ProductCategory;
  /** Optional GLB model URL when a production 3D asset is uploaded to object storage. */
  modelUrl?: string;
  /** Procedural 3D silhouette archetype used when no external GLB is present. */
  silhouette:
    | "polo"
    | "tee"
    | "hoodie"
    | "sweatshirt"
    | "jacket"
    | "top"
    | "trousers"
    | "bag"
    | "accessory";
  components: GarmentComponentConfig[];
  supportedFabrics: FabricType[];
  placementZones: UVPlacementZone[];
  customizationFee: number;
}

export interface ComponentMaterialState {
  componentId: string;
  colorHex: string;
  fabric: FabricType;
  roughness: number;
  metalness: number;
  normalIntensity: number;
}

export type StudioLayerType =
  | "base-fabric"
  | "texture"
  | "pattern"
  | "logo"
  | "artwork"
  | "text"
  | "embroidery"
  | "custom-graphic";

export interface StudioLayer {
  id: string;
  name: string;
  type: StudioLayerType;
  visible: boolean;
  locked: boolean;
  opacity: number;
  componentId: string;
  placementZoneId: string;
  /** Position in normalized UV / placement coordinates (-1..1). */
  x: number;
  y: number;
  scale: number;
  rotation: number;
  colorHex?: string;
  textContent?: string;
  fontFamily?: string;
  assetUrl?: string;
  assetName?: string;
}

export type StudioRightTab =
  | "layers"
  | "artwork"
  | "materials"
  | "properties"
  | "uv-placement"
  | "ai-assistant";

export type StudioWorkspaceMode = "3d" | "2d";

export type CameraPreset = "perspective" | "front" | "back" | "left" | "right";

export interface StudioCameraState {
  preset: CameraPreset;
  zoom: number;
  showGrid: boolean;
  autoRotate: boolean;
  resetNonce: number;
}

export interface CatalogStudioProduct extends Product {
  garmentCategory: StudioGarmentCategory;
}

/* ------------------------------------------------------------------ */
/* AI Provider Contracts                                              */
/* ------------------------------------------------------------------ */

export type AIProviderId = "comfyui-local" | "hosted-inference";

export type AIOperation =
  | "generateArtwork"
  | "editImage"
  | "removeBackground"
  | "inpaint"
  | "generatePattern"
  | "enhanceImage";

export interface AIRequestPayload {
  operation: AIOperation;
  prompt: string;
  negativePrompt?: string;
  sourceImageUrl?: string;
  maskImageUrl?: string;
  width?: number;
  height?: number;
}

export interface AIJobResult {
  jobId: string;
  providerId: AIProviderId;
  operation: AIOperation;
  status: "queued" | "running" | "completed" | "failed" | "unconfigured";
  imageUrl?: string;
  error?: string;
  createdAt: string;
}

export interface AIProvider {
  readonly id: AIProviderId;
  readonly label: string;
  readonly description: string;
  isConfigured(): Promise<boolean>;
  generateArtwork(req: AIRequestPayload): Promise<AIJobResult>;
  editImage(req: AIRequestPayload): Promise<AIJobResult>;
  removeBackground(req: AIRequestPayload): Promise<AIJobResult>;
  inpaint(req: AIRequestPayload): Promise<AIJobResult>;
  generatePattern(req: AIRequestPayload): Promise<AIJobResult>;
  enhanceImage(req: AIRequestPayload): Promise<AIJobResult>;
}
