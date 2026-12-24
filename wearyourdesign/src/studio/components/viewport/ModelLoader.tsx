"use client";

import { Html, useGLTF } from "@react-three/drei";
import { Suspense, useMemo } from "react";
import type { ThreeEvent } from "@react-three/fiber";

import { GARMENT_CATEGORY_CONFIGS } from "@/studio/config/product-configs";
import { useStudioStore } from "@/studio/stores/useStudioStore";
import type { ComponentMaterialState, StudioGarmentCategory } from "@/studio/types";

interface ModelProps {
  category: StudioGarmentCategory;
  modelUrl?: string;
}

function getMat(
  materials: Record<string, ComponentMaterialState>,
  id: string,
  fallbackHex = "#F6F1E9",
): { color: string; roughness: number; metalness: number } {
  const m = materials[id];
  return m
    ? { color: m.colorHex, roughness: m.roughness, metalness: m.metalness }
    : { color: fallbackHex, roughness: 0.75, metalness: 0.02 };
}

function GLBModel({ url }: { url: string }) {
  const gltf = useGLTF(url);
  return <primitive object={gltf.scene} />;
}

/**
 * Interactive procedural 3D garment stage when no external GLB model URL is
 * configured for the category. Each sub-mesh maps to a real componentId in
 * `GARMENT_CATEGORY_CONFIGS` so clicking in 3D selects that component and
 * updates its PBR material in real time.
 */
function ProceduralGarmentMesh({ category }: { category: StudioGarmentCategory }) {
  const materials = useStudioStore((s) => s.componentMaterials);
  const selectedComponentId = useStudioStore((s) => s.selectedComponentId);
  const selectComponent = useStudioStore((s) => s.selectComponent);
  const layers = useStudioStore((s) => s.layers);

  const cfg = GARMENT_CATEGORY_CONFIGS[category];

  const onSelect = (componentId: string) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    selectComponent(componentId);
  };

  const bodyMat = getMat(materials, cfg.components[0]?.id ?? "body");
  const collarMat = getMat(materials, "collar", "#E9DFD0");
  const sleeveMat = getMat(materials, "sleeves", bodyMat.color);
  const leftSleeveMat = getMat(materials, "left-sleeve", sleeveMat.color);
  const rightSleeveMat = getMat(materials, "right-sleeve", sleeveMat.color);
  const cuffsMat = getMat(materials, "cuffs", collarMat.color);
  const hardwareMat = getMat(
    materials,
    cfg.components.find((c) => c.defaultFabric === "brass-metal")?.id ?? "buttons",
    "#B58B62",
  );

  // Visible graphic/text layers projected as subtle 3D badge planes on the garment
  const visibleArtworkLayers = useMemo(
    () =>
      layers.filter(
        (l) => l.visible && l.type !== "base-fabric",
      ),
    [layers],
  );

  const ringHighlight = (id: string) =>
    selectedComponentId === id ? "#B58B62" : "#000000";
  const emissiveIntensity = (id: string) =>
    selectedComponentId === id ? 0.14 : 0;

  if (cfg.silhouette === "trousers") {
    const waistMat = getMat(materials, "waistband", "#4D5F70");
    const legMat = getMat(materials, "legs", "#4D5F70");
    const pocketMat = getMat(materials, "pockets", "#4D5F70");
    return (
      <group position={[0, -0.1, 0]}>
        <mesh position={[0, 0.85, 0]} onClick={onSelect("waistband")} castShadow receiveShadow>
          <cylinderGeometry args={[0.46, 0.48, 0.16, 28]} />
          <meshStandardMaterial {...waistMat} emissive={ringHighlight("waistband")} emissiveIntensity={emissiveIntensity("waistband")} />
        </mesh>
        <mesh position={[-0.22, -0.05, 0]} onClick={onSelect("legs")} castShadow receiveShadow>
          <cylinderGeometry args={[0.21, 0.15, 1.68, 24]} />
          <meshStandardMaterial {...legMat} emissive={ringHighlight("legs")} emissiveIntensity={emissiveIntensity("legs")} />
        </mesh>
        <mesh position={[0.22, -0.05, 0]} onClick={onSelect("legs")} castShadow receiveShadow>
          <cylinderGeometry args={[0.21, 0.15, 1.68, 24]} />
          <meshStandardMaterial {...legMat} emissive={ringHighlight("legs")} emissiveIntensity={emissiveIntensity("legs")} />
        </mesh>
        <mesh position={[-0.24, 0.56, 0.22]} onClick={onSelect("pockets")} castShadow>
          <boxGeometry args={[0.22, 0.24, 0.04]} />
          <meshStandardMaterial {...pocketMat} />
        </mesh>
        <mesh position={[0.24, 0.56, 0.22]} onClick={onSelect("pockets")} castShadow>
          <boxGeometry args={[0.22, 0.24, 0.04]} />
          <meshStandardMaterial {...pocketMat} />
        </mesh>
        <mesh position={[0, 0.85, 0.48]} onClick={onSelect("buttons")}>
          <cylinderGeometry args={[0.04, 0.04, 0.03, 16]} />
          <meshStandardMaterial {...hardwareMat} />
        </mesh>
      </group>
    );
  }

  if (cfg.silhouette === "bag") {
    const mainMat = getMat(materials, "main-body", "#A97B50");
    const handleMat = getMat(materials, "handles", "#8C623C");
    const compMat = getMat(materials, "compartments", "#A97B50");
    return (
      <group position={[0, -0.1, 0]}>
        <mesh position={[0, 0, 0]} onClick={onSelect("main-body")} castShadow receiveShadow>
          <boxGeometry args={[1.25, 1.05, 0.46]} />
          <meshStandardMaterial {...mainMat} emissive={ringHighlight("main-body")} emissiveIntensity={emissiveIntensity("main-body")} />
        </mesh>
        <mesh position={[0, -0.08, 0.24]} onClick={onSelect("compartments")} castShadow>
          <boxGeometry args={[0.85, 0.58, 0.04]} />
          <meshStandardMaterial {...compMat} />
        </mesh>
        <mesh position={[0, 0.55, 0.14]} onClick={onSelect("handles")} castShadow>
          <torusGeometry args={[0.26, 0.04, 14, 32, Math.PI]} />
          <meshStandardMaterial {...handleMat} />
        </mesh>
        <mesh position={[0, 0.55, -0.14]} onClick={onSelect("handles")} castShadow>
          <torusGeometry args={[0.26, 0.04, 14, 32, Math.PI]} />
          <meshStandardMaterial {...handleMat} />
        </mesh>
        <mesh position={[0, 0.28, 0.25]} onClick={onSelect("hardware")}>
          <boxGeometry args={[0.16, 0.06, 0.04]} />
          <meshStandardMaterial {...hardwareMat} />
        </mesh>
      </group>
    );
  }

  if (cfg.silhouette === "accessory") {
    const primMat = getMat(materials, "main-body", "#C9A25E");
    return (
      <group position={[0, 0, 0]}>
        <mesh rotation={[Math.PI / 2.4, 0, 0]} onClick={onSelect("main-body")} castShadow receiveShadow>
          <torusGeometry args={[0.58, 0.14, 24, 64]} />
          <meshStandardMaterial {...primMat} emissive={ringHighlight("main-body")} emissiveIntensity={emissiveIntensity("main-body")} />
        </mesh>
        <mesh position={[0, 0.44, 0.24]} onClick={onSelect("hardware")} castShadow>
          <cylinderGeometry args={[0.24, 0.24, 0.12, 32]} />
          <meshStandardMaterial {...hardwareMat} />
        </mesh>
      </group>
    );
  }

  // Upper-body garment archetype (Polo, T-Shirt, Hoodie, Sweatshirt, Jacket, Women's Top)
  const isLongSleeve =
    cfg.silhouette === "hoodie" ||
    cfg.silhouette === "sweatshirt" ||
    cfg.silhouette === "jacket";
  const sleeveLen = isLongSleeve ? 1.15 : 0.55;
  const sleeveOffset = isLongSleeve ? -0.18 : 0.12;

  return (
    <group position={[0, -0.05, 0]}>
      {/* Torso / Body */}
      <mesh position={[0, 0, 0]} onClick={onSelect("body")} castShadow receiveShadow>
        <cylinderGeometry args={[0.48, 0.5, 1.45, 32]} />
        <meshStandardMaterial
          {...bodyMat}
          emissive={ringHighlight("body")}
          emissiveIntensity={emissiveIntensity("body")}
        />
      </mesh>

      {/* Collar */}
      <mesh position={[0, 0.74, 0]} rotation={[Math.PI / 2, 0, 0]} onClick={onSelect("collar")} castShadow>
        <torusGeometry args={[0.23, 0.055, 16, 36]} />
        <meshStandardMaterial
          {...collarMat}
          emissive={ringHighlight("collar")}
          emissiveIntensity={emissiveIntensity("collar")}
        />
      </mesh>

      {/* Hoodie Hood & Drawstrings */}
      {cfg.silhouette === "hoodie" ? (
        <group>
          <mesh position={[0, 0.92, -0.14]} onClick={onSelect("hood")} castShadow>
            <sphereGeometry args={[0.34, 24, 20, 0, Math.PI * 2, 0, Math.PI * 0.72]} />
            <meshStandardMaterial {...getMat(materials, "hood", bodyMat.color)} />
          </mesh>
          <mesh position={[-0.08, 0.48, 0.47]} onClick={onSelect("drawstrings")}>
            <cylinderGeometry args={[0.015, 0.015, 0.4, 8]} />
            <meshStandardMaterial {...getMat(materials, "drawstrings", "#B58B62")} />
          </mesh>
          <mesh position={[0.08, 0.48, 0.47]} onClick={onSelect("drawstrings")}>
            <cylinderGeometry args={[0.015, 0.015, 0.4, 8]} />
            <meshStandardMaterial {...getMat(materials, "drawstrings", "#B58B62")} />
          </mesh>
          <mesh position={[0, -0.34, 0.45]} onClick={onSelect("pocket")} castShadow>
            <boxGeometry args={[0.56, 0.34, 0.1]} />
            <meshStandardMaterial {...getMat(materials, "pocket", bodyMat.color)} />
          </mesh>
        </group>
      ) : null}

      {/* Polo Placket & Buttons */}
      {cfg.silhouette === "polo" ? (
        <group>
          <mesh position={[0, 0.46, 0.46]} onClick={onSelect("placket")}>
            <boxGeometry args={[0.1, 0.44, 0.04]} />
            <meshStandardMaterial {...getMat(materials, "placket", collarMat.color)} />
          </mesh>
          {[0.56, 0.44, 0.32].map((y) => (
            <mesh key={y} position={[0, y, 0.49]} rotation={[Math.PI / 2, 0, 0]} onClick={onSelect("buttons")}>
              <cylinderGeometry args={[0.022, 0.022, 0.02, 14]} />
              <meshStandardMaterial {...hardwareMat} />
            </mesh>
          ))}
        </group>
      ) : null}

      {/* Jacket Zipper */}
      {cfg.silhouette === "jacket" ? (
        <mesh position={[0, 0, 0.48]} onClick={onSelect("zipper")}>
          <boxGeometry args={[0.04, 1.4, 0.04]} />
          <meshStandardMaterial {...hardwareMat} />
        </mesh>
      ) : null}

      {/* Left Sleeve */}
      <mesh
        position={[-0.68, sleeveOffset + 0.25, 0]}
        rotation={[0, 0, -0.45]}
        onClick={onSelect(cfg.components.some((c) => c.id === "left-sleeve") ? "left-sleeve" : "sleeves")}
        castShadow
      >
        <cylinderGeometry args={[0.16, 0.14, sleeveLen, 20]} />
        <meshStandardMaterial {...leftSleeveMat} />
      </mesh>

      {/* Right Sleeve */}
      <mesh
        position={[0.68, sleeveOffset + 0.25, 0]}
        rotation={[0, 0, 0.45]}
        onClick={onSelect(cfg.components.some((c) => c.id === "right-sleeve") ? "right-sleeve" : "sleeves")}
        castShadow
      >
        <cylinderGeometry args={[0.16, 0.14, sleeveLen, 20]} />
        <meshStandardMaterial {...rightSleeveMat} />
      </mesh>

      {/* Hem / Cuffs */}
      <mesh position={[0, -0.71, 0]} onClick={onSelect(cfg.components.some((c) => c.id === "cuffs") ? "cuffs" : "body")}>
        <cylinderGeometry args={[0.505, 0.505, 0.09, 32]} />
        <meshStandardMaterial {...cuffsMat} />
      </mesh>

      {/* Active Artwork / Text Layers Indicator */}
      {visibleArtworkLayers.slice(0, 3).map((layer, i) => {
        const z = layer.placementZoneId === "back" ? -0.51 : 0.51;
        const rotY = layer.placementZoneId === "back" ? Math.PI : 0;
        return (
          <group
            key={layer.id}
            position={[layer.x * 0.25, 0.16 + layer.y * 0.25 - i * 0.02, z]}
            rotation={[0, rotY, (layer.rotation * Math.PI) / 180]}
            scale={layer.scale * 0.42}
          >
            <mesh>
              <planeGeometry args={[0.9, 0.45]} />
              <meshStandardMaterial
                color={layer.colorHex ?? "#B58B62"}
                transparent
                opacity={layer.opacity * 0.85}
                roughness={0.6}
              />
            </mesh>
            {layer.textContent ? (
              <Html center distanceFactor={5} style={{ pointerEvents: "none" }}>
                <span className="whitespace-nowrap rounded bg-black/65 px-2 py-0.5 text-[11px] font-medium text-[#F6F1E9] shadow">
                  {layer.textContent}
                </span>
              </Html>
            ) : null}
          </group>
        );
      })}
    </group>
  );
}

export function ModelLoader({ category, modelUrl }: ModelProps) {
  return (
    <Suspense
      fallback={
        <Html center>
          <div className="rounded-md border border-white/15 bg-[#201F1D]/90 px-4 py-2 text-xs text-[#F6F1E9]">
            Loading 3D garment…
          </div>
        </Html>
      }
    >
      {modelUrl ? (
        <GLBModel url={modelUrl} />
      ) : (
        <ProceduralGarmentMesh category={category} />
      )}
    </Suspense>
  );
}
