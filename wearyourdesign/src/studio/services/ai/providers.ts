import type { AIJobResult, AIProvider, AIProviderId, AIRequestPayload } from "@/studio/types";

function makeUnconfiguredResult(
  providerId: AIProviderId,
  operation: AIRequestPayload["operation"],
  reason: string,
): AIJobResult {
  return {
    jobId: `ai-${Date.now().toString(36)}`,
    providerId,
    operation,
    status: "unconfigured",
    error: reason,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Local ComfyUI provider contract.
 * Browser clients never talk directly to ComfyUI with credentials; requests
 * are designed to proxy through a verified server route (`/api/studio/ai`).
 */
export class ComfyUIProvider implements AIProvider {
  readonly id = "comfyui-local" as const;
  readonly label = "ComfyUI (Local Workstation)";
  readonly description =
    "Proxied connection to a local ComfyUI workflow server for SDXL/Flux apparel artwork, background removal, and seamless patterns.";

  async isConfigured(): Promise<boolean> {
    return false;
  }

  private async invoke(req: AIRequestPayload): Promise<AIJobResult> {
    return makeUnconfiguredResult(
      this.id,
      req.operation,
      "Local ComfyUI server is not configured or reachable in this environment. Configure COMFYUI_API_URL on the server in Phase 2 to enable live generation.",
    );
  }

  generateArtwork(req: AIRequestPayload) {
    return this.invoke({ ...req, operation: "generateArtwork" });
  }
  editImage(req: AIRequestPayload) {
    return this.invoke({ ...req, operation: "editImage" });
  }
  removeBackground(req: AIRequestPayload) {
    return this.invoke({ ...req, operation: "removeBackground" });
  }
  inpaint(req: AIRequestPayload) {
    return this.invoke({ ...req, operation: "inpaint" });
  }
  generatePattern(req: AIRequestPayload) {
    return this.invoke({ ...req, operation: "generatePattern" });
  }
  enhanceImage(req: AIRequestPayload) {
    return this.invoke({ ...req, operation: "enhanceImage" });
  }
}

/**
 * Hosted open-source model inference provider contract (e.g. Replicate / Cloud Run).
 */
export class HostedInferenceProvider implements AIProvider {
  readonly id = "hosted-inference" as const;
  readonly label = "Hosted Open-Source Inference";
  readonly description =
    "Server-authenticated cloud GPU inference for print-ready garment graphics and upscaling.";

  async isConfigured(): Promise<boolean> {
    return false;
  }

  private async invoke(req: AIRequestPayload): Promise<AIJobResult> {
    return makeUnconfiguredResult(
      this.id,
      req.operation,
      "Hosted inference API credentials are not configured. Set server-side inference tokens in Phase 2 to enable cloud generation.",
    );
  }

  generateArtwork(req: AIRequestPayload) {
    return this.invoke({ ...req, operation: "generateArtwork" });
  }
  editImage(req: AIRequestPayload) {
    return this.invoke({ ...req, operation: "editImage" });
  }
  removeBackground(req: AIRequestPayload) {
    return this.invoke({ ...req, operation: "removeBackground" });
  }
  inpaint(req: AIRequestPayload) {
    return this.invoke({ ...req, operation: "inpaint" });
  }
  generatePattern(req: AIRequestPayload) {
    return this.invoke({ ...req, operation: "generatePattern" });
  }
  enhanceImage(req: AIRequestPayload) {
    return this.invoke({ ...req, operation: "enhanceImage" });
  }
}

export const aiProviders: Record<AIProviderId, AIProvider> = {
  "comfyui-local": new ComfyUIProvider(),
  "hosted-inference": new HostedInferenceProvider(),
};
