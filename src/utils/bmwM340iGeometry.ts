import * as THREE from 'three';

export type M340iPaintId = 'black-sapphire' | 'portimao-blue' | 'tanzanite-violet' | 'brooklyn-grey';

export interface M340iPaintPreset {
  id: M340iPaintId;
  label: string;
  bodyHex: string;
  trimHex: string;
  swatchHex: string;
  metalness: number;
  roughness: number;
}

export const M340I_PAINTS: M340iPaintPreset[] = [
  {
    id: 'brooklyn-grey',
    label: 'Brooklyn Grey Metallic',
    bodyHex: '#B6BDC7',
    trimHex: '#101218',
    swatchHex: '#BCC3CD',
    metalness: 0.48,
    roughness: 0.19,
  },
  {
    id: 'black-sapphire',
    label: 'Black Sapphire',
    bodyHex: '#0D0B14',
    trimHex: '#14151B',
    swatchHex: '#181424',
    metalness: 0.56,
    roughness: 0.16,
  },
  {
    id: 'portimao-blue',
    label: 'Portimao Blue',
    bodyHex: '#0F3B96',
    trimHex: '#12151C',
    swatchHex: '#1D56C4',
    metalness: 0.58,
    roughness: 0.16,
  },
  {
    id: 'tanzanite-violet',
    label: 'M Violet Dusk',
    bodyHex: '#2C0F4D',
    trimHex: '#16131D',
    swatchHex: '#5B21B6',
    metalness: 0.56,
    roughness: 0.16,
  },
];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function flareOverAxle(z: number, axleZ: number, radius: number, amount: number): number {
  const d = Math.abs(z - axleZ);
  if (d >= radius) return 0;
  const n = d / radius;
  return amount * Math.pow(Math.cos(n * Math.PI * 0.5), 1.4);
}

function archCutoutHeight(z: number, axleZ: number, archRadius: number, baseY: number): number {
  const dz = z - axleZ;
  if (Math.abs(dz) >= archRadius) return baseY;
  const h = 0.345 + Math.sqrt(Math.max(0, archRadius * archRadius - dz * dz)) - 0.03;
  return Math.max(baseY, h);
}

/**
 * Computes closed manifold lofted geometry from longitudinal station rings (ordered CCW looking from +Z).
 */
function buildClosedLoftGeometry(rings: [number, number, number][][]): THREE.BufferGeometry {
  const numRings = rings.length;
  const ptsPerRing = rings[0].length;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i < numRings; i++) {
    for (let j = 0; j < ptsPerRing; j++) {
      positions.push(rings[i][j][0], rings[i][j][1], rings[i][j][2]);
    }
  }

  // Rear cap centroid (index numRings * ptsPerRing) & Front cap centroid (index + 1)
  const rearCenterIdx = numRings * ptsPerRing;
  const frontCenterIdx = rearCenterIdx + 1;

  let rx = 0;
  let ry = 0;
  let rz = 0;
  let fx = 0;
  let fy = 0;
  let fz = 0;
  for (let j = 0; j < ptsPerRing; j++) {
    rx += rings[0][j][0];
    ry += rings[0][j][1];
    rz += rings[0][j][2];
    fx += rings[numRings - 1][j][0];
    fy += rings[numRings - 1][j][1];
    fz += rings[numRings - 1][j][2];
  }
  positions.push(rx / ptsPerRing, ry / ptsPerRing, rz / ptsPerRing);
  positions.push(fx / ptsPerRing, fy / ptsPerRing, fz / ptsPerRing);

  // Side quads between adjacent rings
  for (let i = 0; i < numRings - 1; i++) {
    const rowA = i * ptsPerRing;
    const rowB = (i + 1) * ptsPerRing;
    for (let j = 0; j < ptsPerRing; j++) {
      const nextJ = (j + 1) % ptsPerRing;
      const a = rowA + j;
      const b = rowA + nextJ;
      const c = rowB + nextJ;
      const d = rowB + j;
      indices.push(a, b, c);
      indices.push(a, c, d);
    }
  }

  // Rear cap (-Z normal)
  for (let j = 0; j < ptsPerRing; j++) {
    const nextJ = (j + 1) % ptsPerRing;
    indices.push(rearCenterIdx, nextJ, j);
  }

  // Front cap (+Z normal)
  const lastRow = (numRings - 1) * ptsPerRing;
  for (let j = 0; j < ptsPerRing; j++) {
    const nextJ = (j + 1) % ptsPerRing;
    indices.push(frontCenterIdx, lastRow + j, lastRow + nextJ);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Generates a sculpted BMW M340i G20 lower chassis body (~4.71m L x 1.88m W) with
 * wheel-arch flares, hood crown, shoulder creases, rocker undercut, and tapered bumpers.
 */
export function createM340iLowerBodyGeometry(): THREE.BufferGeometry {
  const zStations = [
    -2.34, -2.28, -2.14, -1.92, -1.78, -1.62, -1.42, -1.22, -1.04, -0.95,
    -0.55, -0.1, 0.35, 0.78, 0.96, 1.08, 1.25, 1.43, 1.61, 1.79, 1.94,
    2.14, 2.28, 2.34,
  ];

  const rings: [number, number, number][][] = [];

  for (const z of zStations) {
    // Plan-view width taper at nose and tail, plus muscular rear & front fender flares
    let halfW = 0.89;
    if (z > 1.75) {
      halfW -= smoothstep(1.75, 2.34, z) * 0.14;
    } else if (z < -1.72) {
      halfW -= smoothstep(-1.72, -2.34, z) * 0.11;
    }
    halfW += flareOverAxle(z, 1.43, 0.45, 0.055);
    halfW += flareOverAxle(z, -1.42, 0.48, 0.075);

    // Beltline & hood/trunk profile
    let shoulderY = 0.92;
    let crownAdd = 0.04;
    if (z >= 0.88) {
      // Long sculpted BMW M340i hood sloping gracefully toward kidney grille
      const hoodT = smoothstep(0.88, 2.34, z);
      shoulderY = 0.92 - hoodT * 0.25;
      crownAdd = 0.055 - hoodT * 0.025;
    } else if (z <= -0.9) {
      // Rear haunch kick-up into crisp trunk decklid
      const tailT = smoothstep(-0.9, -2.34, z);
      shoulderY = 0.92 + Math.sin(tailT * Math.PI * 0.65) * 0.055 - tailT * 0.03;
      crownAdd = 0.045 - tailT * 0.02;
    }

    // Bottom rocker height + wheel arch cutouts + front/rear overhang sweep
    let bottomY = 0.175;
    if (z > 1.85) {
      bottomY = 0.17 + smoothstep(1.85, 2.34, z) * 0.06;
    } else if (z < -1.8) {
      bottomY = 0.18 + smoothstep(-1.8, -2.34, z) * 0.11;
    }
    bottomY = archCutoutHeight(z, 1.43, 0.41, bottomY);
    bottomY = archCutoutHeight(z, -1.42, 0.41, bottomY);

    const midY = bottomY + (shoulderY - bottomY) * 0.56;
    const upperY = shoulderY - 0.045;
    const wBottom = halfW * 0.88;
    const wLower = halfW * 0.985;
    const wShoulder = halfW * 0.945;
    const wDeck = halfW * 0.78;
    const underY = Math.min(bottomY + 0.02, 0.28);

    // Plan-view front nose / rear bumper aerodynamic bow curvature (outer corners sweep back)
    const frontBow = z > 1.85 ? smoothstep(1.85, 2.34, z) * 0.1 : 0;
    const rearBow = z < -1.85 ? smoothstep(-1.85, -2.34, z) * 0.08 : 0;
    const zPos = (x: number) => {
      const xRatio = Math.min(1, Math.abs(x) / Math.max(0.1, halfW));
      return z - frontBow * xRatio * xRatio + rearBow * xRatio * xRatio;
    };

    // 14-point CCW ring when viewed from +Z
    const ring: [number, number, number][] = [
      [0, underY, zPos(0)],
      [wBottom * 0.65, bottomY, zPos(wBottom * 0.65)],
      [wBottom, bottomY + 0.03, zPos(wBottom)],
      [wLower, midY, zPos(wLower)],
      [wShoulder, upperY, zPos(wShoulder)],
      [wDeck, shoulderY, zPos(wDeck)],
      [wDeck * 0.42, shoulderY + crownAdd * 0.85, zPos(wDeck * 0.42)],
      [0, shoulderY + crownAdd, zPos(0)],
      [-wDeck * 0.42, shoulderY + crownAdd * 0.85, zPos(-wDeck * 0.42)],
      [-wDeck, shoulderY, zPos(-wDeck)],
      [-wShoulder, upperY, zPos(-wShoulder)],
      [-wLower, midY, zPos(-wLower)],
      [-wBottom, bottomY + 0.03, zPos(-wBottom)],
      [-wBottom * 0.65, bottomY, zPos(-wBottom * 0.65)],
    ];
    rings.push(ring);
  }

  return buildClosedLoftGeometry(rings);
}

/**
 * Generates the sculpted BMW G20 greenhouse cabin (windshield, roof, fastback rear glass,
 * Hofmeister-kink C-pillar sweep).
 */
export function createM340iCabinGeometry(): THREE.BufferGeometry {
  const specs: { z: number; hwBottom: number; hwTop: number; yBottom: number; yTop: number }[] = [
    { z: -1.78, hwBottom: 0.72, hwTop: 0.62, yBottom: 0.93, yTop: 0.97 },
    { z: -1.45, hwBottom: 0.75, hwTop: 0.61, yBottom: 0.92, yTop: 1.15 },
    { z: -1.05, hwBottom: 0.77, hwTop: 0.59, yBottom: 0.91, yTop: 1.33 },
    { z: -0.68, hwBottom: 0.78, hwTop: 0.59, yBottom: 0.90, yTop: 1.40 },
    { z: -0.22, hwBottom: 0.79, hwTop: 0.59, yBottom: 0.89, yTop: 1.42 },
    { z: 0.16, hwBottom: 0.78, hwTop: 0.58, yBottom: 0.89, yTop: 1.38 },
    { z: 0.52, hwBottom: 0.76, hwTop: 0.58, yBottom: 0.89, yTop: 1.16 },
    { z: 0.84, hwBottom: 0.74, hwTop: 0.62, yBottom: 0.89, yTop: 0.94 },
  ];

  const rings: [number, number, number][][] = specs.map((s) => {
    const crown = s.yTop + 0.028;
    const midY = (s.yBottom + s.yTop) * 0.52;
    const midW = (s.hwBottom + s.hwTop) * 0.52;
    return [
      [0, s.yBottom, s.z],
      [s.hwBottom * 0.6, s.yBottom, s.z],
      [s.hwBottom, s.yBottom + 0.02, s.z],
      [midW, midY, s.z],
      [s.hwTop, s.yTop, s.z],
      [s.hwTop * 0.45, crown - 0.008, s.z],
      [0, crown, s.z],
      [-s.hwTop * 0.45, crown - 0.008, s.z],
      [-s.hwTop, s.yTop, s.z],
      [-midW, midY, s.z],
      [-s.hwBottom, s.yBottom + 0.02, s.z],
      [-s.hwBottom * 0.6, s.yBottom, s.z],
    ];
  });

  return buildClosedLoftGeometry(rings);
}

/**
 * Generates a realistic Lathe tire geometry (rounded performance tread + curved Michelin sidewalls)
 * oriented around X-axis ready to mount on left/right axles.
 */
export function createPerformanceTireGeometry(
  outerRadius = 0.345,
  rimRadius = 0.245,
  width = 0.24,
): THREE.BufferGeometry {
  const halfW = width * 0.5;
  const shoulderW = halfW * 0.88;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(rimRadius, -halfW * 0.86),
    new THREE.Vector2(rimRadius + (outerRadius - rimRadius) * 0.45, -halfW),
    new THREE.Vector2(outerRadius - 0.018, -shoulderW),
    new THREE.Vector2(outerRadius, -shoulderW * 0.55),
    new THREE.Vector2(outerRadius, shoulderW * 0.55),
    new THREE.Vector2(outerRadius - 0.018, shoulderW),
    new THREE.Vector2(rimRadius + (outerRadius - rimRadius) * 0.45, halfW),
    new THREE.Vector2(rimRadius, halfW * 0.86),
  ];
  const lathe = new THREE.LatheGeometry(pts, 32);
  lathe.rotateZ(Math.PI / 2);
  lathe.computeVertexNormals();
  return lathe;
}

/**
 * Computes signed mesh volume using divergence theorem; positive confirms outward triangle winding.
 */
export function computeSignedMeshVolume(geometry: THREE.BufferGeometry): number {
  const pos = geometry.getAttribute('position');
  const index = geometry.getIndex();
  if (!pos || !index) return 0;

  let vol = 0;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const cross = new THREE.Vector3();

  for (let i = 0; i < index.count; i += 3) {
    a.fromBufferAttribute(pos, index.getX(i));
    b.fromBufferAttribute(pos, index.getX(i + 1));
    c.fromBufferAttribute(pos, index.getX(i + 2));
    cross.crossVectors(b, c);
    vol += a.dot(cross) / 6;
  }
  return vol;
}
