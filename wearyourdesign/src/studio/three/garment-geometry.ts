import * as THREE from "three";

/**
 * Parametric garment geometry. Instead of primitive cylinders/boxes, garments
 * are built as smooth lofted surfaces — elliptical cross-sections swept along
 * the body — with deterministic wrinkle displacement, proper UVs for fabric
 * textures, and computed smooth normals. Geometry is generated once per
 * category inside useMemo and shared; nothing here allocates per-frame.
 */

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Deterministic pseudo-noise in [-1, 1] — stable across rebuilds. */
function wrinkleNoise(theta: number, y: number, seed: number): number {
  return (
    Math.sin(theta * 7 + y * 9.3 + seed) * 0.5 +
    Math.sin(theta * 13.7 - y * 15.1 + seed * 2.1) * 0.32 +
    Math.sin(theta * 23.1 + y * 27.7 + seed * 0.7) * 0.18
  );
}

export interface TorsoParams {
  height?: number;
  chestRx?: number;
  waistRx?: number;
  hemRx?: number;
  neckRx?: number;
  /** depth ratio (z radius = rx * depth) */
  depth?: number;
  /** vertical wrinkle amplitude in world units */
  wrinkle?: number;
  rings?: number;
  segs?: number;
  /** UV tiling for fabric textures */
  uvU?: number;
  uvV?: number;
}

/**
 * Upper-body garment shell: hem → waist → chest → shoulder slope → neck hole.
 * One continuous smooth surface, so there are no visible seam rings.
 */
export function createTorsoGeometry(p: TorsoParams = {}): THREE.BufferGeometry {
  const {
    height = 1.52,
    chestRx = 0.5,
    waistRx = 0.43,
    hemRx = 0.53,
    neckRx = 0.17,
    depth = 0.72,
    wrinkle = 0.011,
    rings = 26,
    segs = 72,
    uvU = 3,
    uvV = 2,
  } = p;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // Radius profile control points (t: 0 hem → 1 neck)
  const profile = (t: number): number => {
    // hem flare
    const hem = hemRx + (waistRx - hemRx) * smooth(0, 0.42, t);
    // waist → chest
    const chestT = chestRx + (waistRx - chestRx) * (1 - smooth(0.3, 0.68, t));
    // shoulder → neck taper
    const neck = neckRx + (chestRx * 0.92 - neckRx) * (1 - smooth(0.78, 1, t));
    // blend: use chest line until shoulder, then neck
    const upper = chestT > neck ? chestT : neck;
    return t < 0.72 ? hem + (upper - hem) * smooth(0.25, 0.72, t) : upper;
  };

  for (let i = 0; i <= rings; i++) {
    const t = i / rings;
    const y = -height / 2 + t * height;
    const rx = profile(t);
    const rz = rx * depth;
    // Wrinkles fade toward the neck and strengthen toward the hem
    const wAmp = wrinkle * (1.15 - t * 0.75);
    const foldBias = 1 + smooth(0.55, 1, t) * 0.35; // tighter folds near armhole

    for (let j = 0; j <= segs; j++) {
      const theta = (j / segs) * Math.PI * 2;
      const n = wrinkleNoise(theta, t * 4, 3.7);
      // Extra vertical drape folds near the hem
      const drape = Math.sin(theta * 9 + t * 22) * smooth(0.75, 0, t) * wrinkle * 1.6;
      const rMul = 1 + (n * wAmp + drape) * foldBias;
      positions.push(Math.cos(theta) * rx * rMul, y, Math.sin(theta) * rz * rMul);
      uvs.push((j / segs) * uvU, t * uvV);
    }
  }

  const row = segs + 1;
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < segs; j++) {
      const a = i * row + j;
      const b = a + row;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export interface SleeveParams {
  side: 1 | -1;
  /** world-space length of the sleeve */
  length?: number;
  /** root radius (shoulder) and cuff radius */
  rootRadius?: number;
  cuffRadius?: number;
  /** how far the sleeve angles downward/outward */
  droop?: number;
  /** start height on the torso */
  attachY?: number;
  tubularSegs?: number;
  radialSegs?: number;
}

/**
 * Tapered sleeve built as a tube swept along a curved path — natural
 * shoulder→elbow→cuff bend instead of a straight rotated cylinder.
 */
export function createSleeveGeometry(p: SleeveParams): THREE.BufferGeometry {
  const {
    side,
    length = 0.62,
    rootRadius = 0.175,
    cuffRadius = 0.125,
    droop = 0.5,
    attachY = 0.52,
    tubularSegs = 20,
    radialSegs = 20,
  } = p;

  const sx = side;
  const pts = [
    new THREE.Vector3(sx * 0.34, attachY + 0.08, 0),
    new THREE.Vector3(sx * (0.62 + droop * 0.1), attachY - 0.06, 0.015),
    new THREE.Vector3(sx * (0.86 + droop * 0.16), attachY - length * 0.55, 0.02),
    new THREE.Vector3(sx * (0.92 + droop * 0.2), attachY - length, 0.03),
  ];
  const curve = new THREE.CatmullRomCurve3(pts);
  const frames = curve.computeFrenetFrames(tubularSegs, false);

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const radiusAt = (t: number) =>
    rootRadius + (cuffRadius - rootRadius) * smooth(0.05, 0.95, t) -
    Math.sin(t * Math.PI) * 0.012; // slight bicep fullness

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const point = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const r = radiusAt(t);
    for (let j = 0; j <= radialSegs; j++) {
      const v = (j / radialSegs) * Math.PI * 2;
      const sin = Math.sin(v);
      const cos = -Math.cos(v);
      const nx = cos * N.x + sin * B.x;
      const ny = cos * N.y + sin * B.y;
      const nz = cos * N.z + sin * B.z;
      positions.push(point.x + r * nx, point.y + r * ny, point.z + r * nz);
      normals.push(nx, ny, nz);
      uvs.push((j / radialSegs) * 2, t * 3);
    }
  }

  const row = radialSegs + 1;
  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * row + j;
      const b = a + row;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

export interface LegParams {
  side: 1 | -1;
  /** thigh→ankle taper */
  topRadius?: number;
  bottomRadius?: number;
  /** slight outward stance angle */
  stance?: number;
}

/** Tapered trouser leg with a gentle forward crease bias. */
export function createTrouserLegGeometry(p: LegParams): THREE.BufferGeometry {
  const {
    side,
    topRadius = 0.24,
    bottomRadius = 0.155,
    stance = 0.05,
  } = p;

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(side * 0.17, 0.72, 0.01),
    new THREE.Vector3(side * (0.2 + stance), 0.1, 0.015),
    new THREE.Vector3(side * (0.22 + stance), -0.72, 0.01),
  ]);
  const tubularSegs = 18;
  const radialSegs = 24;
  const frames = curve.computeFrenetFrames(tubularSegs, false);

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const point = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const r = topRadius + (bottomRadius - topRadius) * t;
    for (let j = 0; j <= radialSegs; j++) {
      const v = (j / radialSegs) * Math.PI * 2;
      const sin = Math.sin(v);
      const cos = -Math.cos(v);
      const nx = cos * N.x + sin * B.x;
      const ny = cos * N.y + sin * B.y;
      const nz = cos * N.z + sin * B.z;
      positions.push(point.x + r * nx, point.y + r * ny, point.z + r * nz);
      normals.push(nx, ny, nz);
      uvs.push((j / radialSegs) * 2, t * 4);
    }
  }

  const row = radialSegs + 1;
  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * row + j;
      const b = a + row;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

/** Soft draped hood: half-ellipsoid with a face opening, scaled per category. */
export function createHoodGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.36, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.66);
  geo.scale(1.12, 0.82, 0.72);
  return geo;
}

/** Convenience: dispose helper for geometries created outside JSX args. */
export function disposeGeometry(geo: THREE.BufferGeometry | undefined) {
  geo?.dispose();
}
