import { CanvasTexture, RepeatWrapping } from "three";

import type { FabricType } from "@/studio/types";

/**
 * Runtime-generated fabric textures. Each fabric gets a 256px grayscale
 * bump/roughness canvas — weave grain, rib lines, denim twill — so garments
 * pick up realistic micro-surface detail without shipping image assets.
 * Textures are cached per fabric and shared across every material that uses
 * them (GPU memory stays flat).
 */

const cache = new Map<FabricType, { bump: CanvasTexture; rough: CanvasTexture }>();

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  return [c, ctx];
}

function toTexture(c: HTMLCanvasElement, repeatX: number, repeatY: number): CanvasTexture {
  const tex = new CanvasTexture(c);
  tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  return tex;
}

function grain(ctx: CanvasRenderingContext2D, size: number, alpha: number) {
  const img = ctx.getImageData(0, 0, size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = 128 + (Math.random() - 0.5) * 255 * alpha;
    d[i] = d[i + 1] = d[i + 2] = v;
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}

function weave(ctx: CanvasRenderingContext2D, size: number, cell: number, dark: number) {
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const odd = ((x / cell + y / cell) | 0) % 2 === 0;
      ctx.fillStyle = odd ? `rgba(0,0,0,${dark})` : `rgba(255,255,255,${dark})`;
      ctx.fillRect(x, y, cell, cell);
    }
  }
}

function ribLines(ctx: CanvasRenderingContext2D, size: number, spacing: number, depth: number) {
  const grad = ctx.createLinearGradient(0, 0, spacing, 0);
  grad.addColorStop(0, `rgba(0,0,0,${depth})`);
  grad.addColorStop(0.5, `rgba(255,255,255,${depth})`);
  grad.addColorStop(1, `rgba(0,0,0,${depth})`);
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);
  for (let x = -spacing; x < size + spacing; x += spacing) {
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, spacing, size);
  }
}

function diagonalTwill(ctx: CanvasRenderingContext2D, size: number, spacing: number, depth: number) {
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = `rgba(255,255,255,${depth})`;
  ctx.lineWidth = spacing * 0.45;
  for (let i = -size; i < size * 2; i += spacing) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size, size);
    ctx.stroke();
  }
  ctx.strokeStyle = `rgba(0,0,0,${depth * 0.8})`;
  ctx.lineWidth = 1;
  for (let i = -size; i < size * 2; i += spacing) {
    ctx.beginPath();
    ctx.moveTo(i + spacing * 0.5, 0);
    ctx.lineTo(i + spacing * 0.5 + size, size);
    ctx.stroke();
  }
}

function brushedMetal(ctx: CanvasRenderingContext2D, size: number) {
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 2) {
    const v = 100 + Math.random() * 110;
    ctx.fillStyle = `rgba(${v},${v},${v},0.5)`;
    ctx.fillRect(0, y, size, 1);
  }
}

function paint(fabric: FabricType, kind: "bump" | "rough", size: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(size);
  const isBump = kind === "bump";

  switch (fabric) {
    case "denim":
      if (isBump) diagonalTwill(ctx, size, 7, 0.4);
      else {
        ctx.fillStyle = "#c8c8c8";
        ctx.fillRect(0, 0, size, size);
      }
      break;
    case "rib-knit":
      if (isBump) ribLines(ctx, size, 8, 0.55);
      else {
        ctx.fillStyle = "#d0d0d0";
        ctx.fillRect(0, 0, size, size);
      }
      break;
    case "linen":
    case "oxford":
      if (isBump) {
        weave(ctx, size, fabric === "linen" ? 10 : 6, fabric === "linen" ? 0.22 : 0.3);
        grain(ctx, size, 0.12);
      } else {
        ctx.fillStyle = fabric === "linen" ? "#d8d8d8" : "#cfcfcf";
        ctx.fillRect(0, 0, size, size);
      }
      break;
    case "brass-metal":
      if (isBump) brushedMetal(ctx, size);
      else {
        // Brushed metal: mid roughness with fine anisotropic streaks
        ctx.fillStyle = "#787878";
        ctx.fillRect(0, 0, size, size);
        for (let y = 0; y < size; y += 3) {
          const v = 90 + Math.random() * 80;
          ctx.fillStyle = `rgba(${v},${v},${v},0.4)`;
          ctx.fillRect(0, y, size, 1);
        }
      }
      break;
    case "leather":
      if (isBump) {
        ctx.fillStyle = "#808080";
        ctx.fillRect(0, 0, size, size);
        // Pebbled grain: clusters of soft dots
        for (let i = 0; i < 900; i++) {
          const x = Math.random() * size;
          const y = Math.random() * size;
          const r = 1 + Math.random() * 3;
          const g = ctx.createRadialGradient(x, y, 0, x, y, r);
          const up = Math.random() > 0.5;
          g.addColorStop(0, up ? "rgba(255,255,255,0.20)" : "rgba(0,0,0,0.22)");
          g.addColorStop(1, "rgba(128,128,128,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = "#a8a8a8";
        ctx.fillRect(0, 0, size, size);
      }
      break;
    default:
      // Jersey / pique / interlock / cotton / polyester: fine knit grain
      if (isBump) {
        weave(ctx, size, fabric === "pique-knit" ? 8 : 5, fabric === "pique-knit" ? 0.34 : 0.18);
        grain(ctx, size, 0.1);
      } else {
        ctx.fillStyle = fabric === "polyester" ? "#b8b8b8" : "#c4c4c4";
        ctx.fillRect(0, 0, size, size);
      }
  }
  return c;
}

/** Returns shared bump + roughness textures for a fabric preset. */
export function getFabricTextures(fabric: FabricType) {
  let entry = cache.get(fabric);
  if (!entry) {
    entry = {
      bump: toTexture(paint(fabric, "bump", 256), 4, 4),
      rough: toTexture(paint(fabric, "rough", 256), 4, 4),
    };
    cache.set(fabric, entry);
  }
  return entry;
}
