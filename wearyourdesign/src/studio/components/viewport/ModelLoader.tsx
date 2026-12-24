"use client";

import { Html, RoundedBox, useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useMemo } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";

import { GARMENT_CATEGORY_CONFIGS } from "@/studio/config/product-configs";
import { useStudioStore } from "@/studio/stores/useStudioStore";
import {
  createHoodGeometry,
  createSleeveGeometry,
  createTorsoGeometry,
  createTrouserLegGeometry,
} from "@/studio/three/garment-geometry";
import { getFabricTextures } from "@/studio/three/fabric-textures";
import type {
  ComponentMaterialState,
  StudioGarmentCategory,
} from "@/studio/types";

interface ModelProps {
  category: StudioGarmentCategory;
  modelUrl?: string;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const n = parseInt(hex.replace("#", ""), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

/** Lighten a hex colour toward white for sheen tinting. */
function lightenHex(hex: string, amount: number): string {
  const { r, g, b } = hexToRgb(hex);
  const mix = (c: number) => Math.round(c + (255 - c) * amount);
  return `#${((mix(r) << 16) | (mix(g) << 8) | mix(b)).toString(16).padStart(6, "0")}`;
}

interface ResolvedMaterial {
  colorHex: string;
  roughness: number;
  metalness: number;
  normalIntensity: number;
  fabric: ComponentMaterialState["fabric"];
}

function resolveMaterial(
  materials: Record<string, ComponentMaterialState>,
  id: string,
  fallbackHex = "#F6F1E9",
): ResolvedMaterial {
  const m = materials[id];
  return m
    ? {
        colorHex: m.colorHex,
        roughness: m.roughness,
        metalness: m.metalness,
        normalIntensity: m.normalIntensity,
        fabric: m.fabric,
      }
    : {
        colorHex: fallbackHex,
        roughness: 0.75,
        metalness: 0.02,
        normalIntensity: 0.015,
        fabric: "jersey",
      };
}

/**
 * Fabric/hardware PBR props. Cloth gets sheen + a generated weave bump map;
 * metal gets high metalness, env reflection and brushed bump. Shared across
 * every garment part so the whole piece reads as one material system.
 */
function fabricMaterialProps(
  mat: ResolvedMaterial,
  selected: boolean,
) {
  const isMetal = mat.fabric === "brass-metal" || mat.metalness > 0.5;
  const tex = getFabricTextures(isMetal ? "brass-metal" : mat.fabric);
  return {
    color: mat.colorHex,
    roughness: isMetal ? Math.min(mat.roughness, 0.38) : mat.roughness,
    metalness: isMetal ? 0.92 : mat.metalness,
    sheen: isMetal ? 0 : 0.9,
    sheenRoughness: 0.55,
    sheenColor: lightenHex(mat.colorHex, 0.45),
    bumpMap: tex.bump,
    bumpScale: isMetal ? 0.04 : Math.max(0.008, mat.normalIntensity * 2.2),
    envMapIntensity: isMetal ? 1.5 : 0.85,
    emissive: selected ? "#B58B62" : "#000000",
    emissiveIntensity: selected ? 0.12 : 0,
  };
}

function GLBModel({ url }: { url: string }) {
  const gltf = useGLTF(url);
  return <primitive object={gltf.scene} />;
}

/* ------------------------------------------------------------------ */
/* Procedural garment — lofted torso, curved sleeves, real collars     */
/* ------------------------------------------------------------------ */

function UpperBodyGarment({ category }: { category: StudioGarmentCategory }) {
  const materials = useStudioStore((s) => s.componentMaterials);
  const selectedComponentId = useStudioStore((s) => s.selectedComponentId);
  const selectComponent = useStudioStore((s) => s.selectComponent);
  const layers = useStudioStore((s) => s.layers);

  const cfg = GARMENT_CATEGORY_CONFIGS[category];
  const mat = (id: string, fallback?: string) =>
    resolveMaterial(materials, id, fallback);
  const sel = (id: string) => selectedComponentId === id;
  const onSelect = (componentId: string) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    selectComponent(componentId);
  };

  const isLongSleeve =
    cfg.silhouette === "hoodie" ||
    cfg.silhouette === "sweatshirt" ||
    cfg.silhouette === "jacket";
  const isWomens = cfg.silhouette === "top";
  const sleeveLength = isLongSleeve ? 1.02 : 0.52;
  const sleeveDroop = isLongSleeve ? 0.62 : 0.4;

  /* Geometry — built once per silhouette, disposed on category change. */
  const geo = useMemo(() => {
    const torso = createTorsoGeometry({
      height: isWomens ? 1.42 : 1.52,
      chestRx: isWomens ? 0.44 : 0.5,
      waistRx: isWomens ? 0.39 : 0.43,
      hemRx: isWomens ? 0.47 : 0.53,
      depth: isWomens ? 0.66 : 0.72,
      wrinkle: cfg.silhouette === "jacket" ? 0.007 : 0.012,
    });
    const sleeveL = createSleeveGeometry({
      side: -1,
      length: sleeveLength,
      droop: sleeveDroop,
      rootRadius: isWomens ? 0.13 : 0.17,
      cuffRadius: isWomens ? 0.095 : 0.12,
    });
    const sleeveR = createSleeveGeometry({
      side: 1,
      length: sleeveLength,
      droop: sleeveDroop,
      rootRadius: isWomens ? 0.13 : 0.17,
      cuffRadius: isWomens ? 0.095 : 0.12,
    });
    const hood =
      cfg.silhouette === "hoodie" ? createHoodGeometry() : undefined;
    return { torso, sleeveL, sleeveR, hood };
  }, [cfg.silhouette, isWomens, sleeveLength, sleeveDroop]);

  useEffect(() => {
    return () => {
      geo.torso.dispose();
      geo.sleeveL.dispose();
      geo.sleeveR.dispose();
      geo.hood?.dispose();
    };
  }, [geo]);

  const hasComp = (id: string) => cfg.components.some((c) => c.id === id);
  const leftSleeveId = hasComp("left-sleeve") ? "left-sleeve" : "sleeves";
  const rightSleeveId = hasComp("right-sleeve") ? "right-sleeve" : "sleeves";
  const bodyMat = mat("body");
  const collarMat = mat("collar", "#E9DFD0");
  const cuffMat = mat("cuffs", collarMat.colorHex);
  const hardware = mat(
    cfg.components.find((c) => c.defaultFabric === "brass-metal")?.id ?? "buttons",
    "#B58B62",
  );
  const isPolo = cfg.silhouette === "polo";
  const isHoodie = cfg.silhouette === "hoodie";
  const isJacket = cfg.silhouette === "jacket";
  const isCrew = !isPolo && !isHoodie && !isJacket;

  return (
    <group position={[0, -0.05, 0]}>
      {/* Torso — one smooth lofted shell */}
      <mesh
        geometry={geo.torso}
        onClick={onSelect("body")}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial {...fabricMaterialProps(bodyMat, sel("body"))} />
      </mesh>

      {/* Sleeves — curved tapered tubes */}
      <mesh
        geometry={geo.sleeveL}
        onClick={onSelect(leftSleeveId)}
        castShadow
      >
        <meshPhysicalMaterial {...fabricMaterialProps(mat(leftSleeveId, bodyMat.colorHex), sel(leftSleeveId) || sel("sleeves"))} />
      </mesh>
      <mesh
        geometry={geo.sleeveR}
        onClick={onSelect(rightSleeveId)}
        castShadow
      >
        <meshPhysicalMaterial {...fabricMaterialProps(mat(rightSleeveId, bodyMat.colorHex), sel(rightSleeveId) || sel("sleeves"))} />
      </mesh>

      {/* Neckline */}
      {isCrew ? (
        <mesh
          position={[0, 0.71, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[1, 0.78, 1]}
          onClick={onSelect("collar")}
          castShadow
        >
          <torusGeometry args={[0.21, 0.05, 18, 40]} />
          <meshPhysicalMaterial {...fabricMaterialProps(collarMat, sel("collar"))} />
        </mesh>
      ) : null}

      {/* Polo: knit collar band + folded leaves + placket + buttons */}
      {isPolo ? (
        <group>
          <mesh
            position={[0, 0.72, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[1, 0.8, 1]}
          >
            <torusGeometry args={[0.215, 0.038, 16, 36]} />
            <meshPhysicalMaterial {...fabricMaterialProps(collarMat, sel("collar"))} />
          </mesh>
          {([-1, 1] as const).map((s) => (
            <mesh
              key={s}
              position={[s * 0.1, 0.68, 0.17]}
              rotation={[-0.55, s * -0.28, s * 0.12]}
              onClick={onSelect("collar")}
              castShadow
            >
              <boxGeometry args={[0.17, 0.02, 0.13]} />
              <meshPhysicalMaterial {...fabricMaterialProps(collarMat, sel("collar"))} />
            </mesh>
          ))}
          <mesh
            position={[0, 0.42, 0.465]}
            onClick={onSelect("placket")}
            castShadow
          >
            <boxGeometry args={[0.11, 0.5, 0.035]} />
            <meshPhysicalMaterial {...fabricMaterialProps(mat("placket", collarMat.colorHex), sel("placket"))} />
          </mesh>
          {[0.6, 0.47, 0.34, 0.21].map((y) => (
            <mesh
              key={y}
              position={[0, y, 0.5]}
              rotation={[Math.PI / 2, 0, 0]}
              onClick={onSelect("buttons")}
            >
              <cylinderGeometry args={[0.024, 0.024, 0.018, 14]} />
              <meshPhysicalMaterial {...fabricMaterialProps(hardware, sel("buttons"))} />
            </mesh>
          ))}
        </group>
      ) : null}

      {/* Jacket: stand collar, zipper with pull, pocket flaps */}
      {isJacket ? (
        <group>
          <mesh
            position={[0, 0.73, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[1, 0.82, 1]}
            onClick={onSelect("collar")}
            castShadow
          >
            <torusGeometry args={[0.225, 0.055, 16, 36]} />
            <meshPhysicalMaterial {...fabricMaterialProps(collarMat, sel("collar"))} />
          </mesh>
          <mesh position={[0, 0.05, 0.475]} onClick={onSelect("zipper")}>
            <boxGeometry args={[0.035, 1.42, 0.03]} />
            <meshPhysicalMaterial {...fabricMaterialProps(hardware, sel("zipper"))} />
          </mesh>
          <mesh position={[0.05, -0.18, 0.5]} onClick={onSelect("zipper")}>
            <boxGeometry args={[0.05, 0.14, 0.025]} />
            <meshPhysicalMaterial {...fabricMaterialProps(hardware, sel("zipper"))} />
          </mesh>
          {([-1, 1] as const).map((s) => (
            <mesh
              key={s}
              position={[s * 0.26, -0.28, 0.47]}
              rotation={[-0.12, s * 0.18, 0]}
              onClick={onSelect("pockets")}
              castShadow
            >
              <boxGeometry args={[0.3, 0.16, 0.05]} />
              <meshPhysicalMaterial {...fabricMaterialProps(mat("pockets", bodyMat.colorHex), sel("pockets"))} />
            </mesh>
          ))}
        </group>
      ) : null}

      {/* Hoodie: hood, drawstrings, kangaroo pocket */}
      {isHoodie && geo.hood ? (
        <group>
          <mesh
            geometry={geo.hood}
            position={[0, 0.78, -0.13]}
            rotation={[-0.28, 0, 0]}
            onClick={onSelect("hood")}
            castShadow
          >
            <meshPhysicalMaterial {...fabricMaterialProps(mat("hood", bodyMat.colorHex), sel("hood"))} />
          </mesh>
          {([-1, 1] as const).map((s) => (
            <group key={s}>
              <mesh
                position={[s * 0.075, 0.52, 0.4]}
                rotation={[0.12, 0, s * 0.06]}
                onClick={onSelect("drawstrings")}
              >
                <cylinderGeometry args={[0.014, 0.014, 0.42, 8]} />
                <meshPhysicalMaterial {...fabricMaterialProps(mat("drawstrings", "#B58B62"), sel("drawstrings"))} />
              </mesh>
              <mesh position={[s * 0.075, 0.32, 0.42]} onClick={onSelect("drawstrings")}>
                <sphereGeometry args={[0.028, 12, 10]} />
                <meshPhysicalMaterial {...fabricMaterialProps(mat("drawstrings", "#B58B62"), sel("drawstrings"))} />
              </mesh>
            </group>
          ))}
          <mesh
            position={[0, -0.34, 0.44]}
            rotation={[-0.1, 0, 0]}
            onClick={onSelect("pocket")}
            castShadow
          >
            <boxGeometry args={[0.62, 0.36, 0.1]} />
            <meshPhysicalMaterial {...fabricMaterialProps(mat("pocket", bodyMat.colorHex), sel("pocket"))} />
          </mesh>
        </group>
      ) : null}

      {/* Hem band */}
      <mesh
        position={[0, -0.72, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        onClick={onSelect(cfg.components.some((c) => c.id === "cuffs") ? "cuffs" : "body")}
      >
        <torusGeometry args={[0.5, 0.032, 14, 48]} />
        <meshPhysicalMaterial {...fabricMaterialProps(cuffMat, sel("cuffs") || sel("body"))} />
      </mesh>

      {/* Cuff bands on long sleeves */}
      {isLongSleeve ? (
        <>
          <mesh
            position={[-0.97, -0.56, 0.03]}
            rotation={[0, 0, 0.62]}
            onClick={onSelect("cuffs")}
          >
            <torusGeometry args={[0.125, 0.028, 12, 28]} />
            <meshPhysicalMaterial {...fabricMaterialProps(cuffMat, sel("cuffs"))} />
          </mesh>
          <mesh
            position={[0.97, -0.56, 0.03]}
            rotation={[0, 0, -0.62]}
            onClick={onSelect("cuffs")}
          >
            <torusGeometry args={[0.125, 0.028, 12, 28]} />
            <meshPhysicalMaterial {...fabricMaterialProps(cuffMat, sel("cuffs"))} />
          </mesh>
        </>
      ) : null}

      {/* Active artwork / text layers projected onto the garment */}
      {layers
        .filter((l) => l.visible && l.type !== "base-fabric")
        .slice(0, 3)
        .map((layer, i) => {
          const z = layer.placementZoneId === "back" ? -0.53 : 0.53;
          const rotY = layer.placementZoneId === "back" ? Math.PI : 0;
          return (
            <group
              key={layer.id}
              position={[layer.x * 0.26, 0.18 + layer.y * 0.26 - i * 0.02, z]}
              rotation={[0, rotY, (layer.rotation * Math.PI) / 180]}
              scale={layer.scale * 0.44}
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

/* ------------------------------------------------------------------ */
/* Trousers                                                            */
/* ------------------------------------------------------------------ */

function TrousersGarment() {
  const materials = useStudioStore((s) => s.componentMaterials);
  const selectedComponentId = useStudioStore((s) => s.selectedComponentId);
  const selectComponent = useStudioStore((s) => s.selectComponent);
  const layers = useStudioStore((s) => s.layers);

  const mat = (id: string, fallback?: string) =>
    resolveMaterial(materials, id, fallback);
  const sel = (id: string) => selectedComponentId === id;
  const onSelect = (componentId: string) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    selectComponent(componentId);
  };

  const geo = useMemo(
    () => ({
      legL: createTrouserLegGeometry({ side: -1 }),
      legR: createTrouserLegGeometry({ side: 1 }),
    }),
    [],
  );
  useEffect(() => {
    return () => {
      geo.legL.dispose();
      geo.legR.dispose();
    };
  }, [geo]);

  const legMat = mat("legs", "#4D5F70");
  const waistMat = mat("waistband", "#4D5F70");
  const pocketMat = mat("pockets", "#4D5F70");
  const stitchMat = mat("stitching", "#B58B62");
  const hardware = mat("buttons", "#B58B62");

  return (
    <group position={[0, -0.05, 0]}>
      {/* Waistband */}
      <mesh
        position={[0, 0.82, 0]}
        onClick={onSelect("waistband")}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.47, 0.5, 0.18, 36]} />
        <meshPhysicalMaterial {...fabricMaterialProps(waistMat, sel("waistband"))} />
      </mesh>

      {/* Legs */}
      <mesh geometry={geo.legL} onClick={onSelect("legs")} castShadow receiveShadow>
        <meshPhysicalMaterial {...fabricMaterialProps(legMat, sel("legs"))} />
      </mesh>
      <mesh geometry={geo.legR} onClick={onSelect("legs")} castShadow receiveShadow>
        <meshPhysicalMaterial {...fabricMaterialProps(legMat, sel("legs"))} />
      </mesh>

      {/* Back pockets */}
      {([-1, 1] as const).map((s) => (
        <RoundedBox
          key={s}
          args={[0.24, 0.26, 0.05]}
          radius={0.02}
          smoothness={3}
          position={[s * 0.18, 0.32, -0.245]}
          rotation={[-0.08, s * 0.12, 0]}
          onClick={onSelect("pockets")}
          castShadow
        >
          <meshPhysicalMaterial {...fabricMaterialProps(pocketMat, sel("pockets"))} />
        </RoundedBox>
      ))}

      {/* Fly + stitching hint */}
      <mesh position={[0, 0.5, 0.46]} onClick={onSelect("stitching")}>
        <boxGeometry args={[0.03, 0.4, 0.02]} />
        <meshPhysicalMaterial {...fabricMaterialProps(stitchMat, sel("stitching"))} />
      </mesh>
      {[0.62, 0.4].map((y) =>
        ([-1, 1] as const).map((s) => (
          <mesh key={`${y}-${s}`} position={[s * 0.045, y, 0.475]} onClick={onSelect("stitching")}>
            <boxGeometry args={[0.008, 0.16, 0.012]} />
            <meshPhysicalMaterial {...fabricMaterialProps(stitchMat, sel("stitching"))} />
          </mesh>
        )),
      )}

      {/* Waist button + rivets */}
      <mesh position={[0, 0.82, 0.48]} rotation={[Math.PI / 2, 0, 0]} onClick={onSelect("buttons")}>
        <cylinderGeometry args={[0.045, 0.045, 0.03, 18]} />
        <meshPhysicalMaterial {...fabricMaterialProps(hardware, sel("buttons"))} />
      </mesh>
      {([-1, 1] as const).map((s) =>
        [0.28, -0.05].map((y) => (
          <mesh key={`${s}-${y}`} position={[s * 0.3, y, 0.24]} rotation={[Math.PI / 2, 0, 0]} onClick={onSelect("buttons")}>
            <cylinderGeometry args={[0.02, 0.02, 0.015, 12]} />
            <meshPhysicalMaterial {...fabricMaterialProps(hardware, sel("buttons"))} />
          </mesh>
        )),
      )}

      {/* Artwork layers */}
      {layers
        .filter((l) => l.visible && l.type !== "base-fabric")
        .slice(0, 2)
        .map((layer, i) => (
          <group
            key={layer.id}
            position={[layer.placementZoneId === "back" ? 0.18 : -0.18, 0.1 + layer.y * 0.2 - i * 0.02, layer.placementZoneId === "back" ? -0.26 : 0.26]}
            rotation={[0, layer.placementZoneId === "back" ? Math.PI : 0, (layer.rotation * Math.PI) / 180]}
            scale={layer.scale * 0.4}
          >
            <mesh>
              <planeGeometry args={[0.8, 0.5]} />
              <meshStandardMaterial color={layer.colorHex ?? "#B58B62"} transparent opacity={layer.opacity * 0.85} roughness={0.6} />
            </mesh>
          </group>
        ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Bags                                                                */
/* ------------------------------------------------------------------ */

function BagGarment() {
  const materials = useStudioStore((s) => s.componentMaterials);
  const selectedComponentId = useStudioStore((s) => s.selectedComponentId);
  const selectComponent = useStudioStore((s) => s.selectComponent);

  const mat = (id: string, fallback?: string) =>
    resolveMaterial(materials, id, fallback);
  const sel = (id: string) => selectedComponentId === id;
  const onSelect = (componentId: string) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    selectComponent(componentId);
  };

  const strapCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.62, 0.32, -0.1),
        new THREE.Vector3(-0.78, 0.85, -0.05),
        new THREE.Vector3(0, 1.12, 0.02),
        new THREE.Vector3(0.78, 0.85, -0.05),
        new THREE.Vector3(0.62, 0.32, -0.1),
      ]),
    [],
  );
  const strapGeo = useMemo(
    () => new THREE.TubeGeometry(strapCurve, 32, 0.035, 10, false),
    [strapCurve],
  );
  useEffect(() => () => strapGeo.dispose(), [strapGeo]);

  const bodyMat = mat("main-body", "#A97B50");
  const handleMat = mat("handles", "#8C623C");
  const strapMat = mat("straps", "#8C623C");
  const compMat = mat("compartments", "#A97B50");
  const hardware = mat("hardware", "#B58B62");

  return (
    <group position={[0, -0.1, 0]}>
      {/* Body — soft rounded edges read as stitched leather */}
      <RoundedBox
        args={[1.25, 1.05, 0.46]}
        radius={0.07}
        smoothness={4}
        onClick={onSelect("main-body")}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial {...fabricMaterialProps(bodyMat, sel("main-body"))} />
      </RoundedBox>

      {/* Front compartment */}
      <RoundedBox
        args={[0.85, 0.56, 0.07]}
        radius={0.035}
        smoothness={3}
        position={[0, -0.06, 0.25]}
        onClick={onSelect("compartments")}
        castShadow
      >
        <meshPhysicalMaterial {...fabricMaterialProps(compMat, sel("compartments"))} />
      </RoundedBox>

      {/* Top handles */}
      {([-1, 1] as const).map((s) => (
        <mesh
          key={s}
          position={[s * 0.28, 0.56, 0.12]}
          rotation={[0.25, 0, s * 0.35]}
          onClick={onSelect("handles")}
          castShadow
        >
          <torusGeometry args={[0.14, 0.032, 12, 28, Math.PI * 1.15]} />
          <meshPhysicalMaterial {...fabricMaterialProps(handleMat, sel("handles"))} />
        </mesh>
      ))}

      {/* Crossbody strap */}
      <mesh geometry={strapGeo} onClick={onSelect("straps")} castShadow>
        <meshPhysicalMaterial {...fabricMaterialProps(strapMat, sel("straps"))} />
      </mesh>

      {/* Clasp + feet */}
      <mesh position={[0, 0.3, 0.26]} onClick={onSelect("hardware")}>
        <boxGeometry args={[0.17, 0.07, 0.05]} />
        <meshPhysicalMaterial {...fabricMaterialProps(hardware, sel("hardware"))} />
      </mesh>
      {([-1, 1] as const).map((sx) =>
        ([-1, 1] as const).map((sz) => (
          <mesh key={`${sx}-${sz}`} position={[sx * 0.45, -0.56, sz * 0.15]}>
            <cylinderGeometry args={[0.035, 0.045, 0.05, 12]} />
            <meshPhysicalMaterial {...fabricMaterialProps(hardware, false)} />
          </mesh>
        )),
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Accessories / jewellery                                             */
/* ------------------------------------------------------------------ */

function AccessoryGarment() {
  const materials = useStudioStore((s) => s.componentMaterials);
  const selectedComponentId = useStudioStore((s) => s.selectedComponentId);
  const selectComponent = useStudioStore((s) => s.selectComponent);

  const mat = (id: string, fallback?: string) =>
    resolveMaterial(materials, id, fallback);
  const sel = (id: string) => selectedComponentId === id;
  const onSelect = (componentId: string) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    selectComponent(componentId);
  };

  const bodyMat = mat("main-body", "#C9A25E");
  const hardware = mat("hardware", "#B58B62");

  return (
    <group position={[0, 0, 0]}>
      {/* Band */}
      <mesh
        rotation={[Math.PI / 2.4, 0, 0]}
        onClick={onSelect("main-body")}
        castShadow
        receiveShadow
      >
        <torusGeometry args={[0.58, 0.15, 28, 72]} />
        <meshPhysicalMaterial {...fabricMaterialProps(bodyMat, sel("main-body"))} />
      </mesh>
      {/* Inner accent ring */}
      <mesh rotation={[Math.PI / 2.4, 0, 0]} position={[0, 0.015, 0]}>
        <torusGeometry args={[0.58, 0.085, 20, 64]} />
        <meshPhysicalMaterial {...fabricMaterialProps(hardware, sel("hardware"))} />
      </mesh>
      {/* Bezel / clasp */}
      <mesh position={[0, 0.44, 0.22]} onClick={onSelect("hardware")} castShadow>
        <cylinderGeometry args={[0.22, 0.24, 0.1, 36]} />
        <meshPhysicalMaterial {...fabricMaterialProps(hardware, sel("hardware"))} />
      </mesh>
      <mesh position={[0, 0.44, 0.28]} rotation={[Math.PI / 2, 0, 0]} onClick={onSelect("hardware")}>
        <cylinderGeometry args={[0.16, 0.16, 0.03, 32]} />
        <meshPhysicalMaterial {...fabricMaterialProps(mat("main-body", "#C9A25E"), false)} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */

/**
 * Interactive procedural 3D garment stage. Each sub-mesh maps to a real
 * componentId in `GARMENT_CATEGORY_CONFIGS` so clicking in 3D selects that
 * component and updates its PBR material in real time.
 */
function ProceduralGarmentMesh({ category }: { category: StudioGarmentCategory }) {
  const cfg = GARMENT_CATEGORY_CONFIGS[category];

  if (cfg.silhouette === "trousers") {
    return <TrousersGarment />;
  }
  if (cfg.silhouette === "bag") {
    return <BagGarment />;
  }
  if (cfg.silhouette === "accessory") {
    return <AccessoryGarment />;
  }
  return <UpperBodyGarment category={category} />;
}

export function ModelLoader({ category, modelUrl }: ModelProps) {
  return (
    <Suspense
      fallback={
        <Html center>
          <div className="rounded-md border border-white/15 bg-[#201F1D]/90 px-4 py-2 text-xs text-[#F6F1E9]">
            Preparing garment…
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
