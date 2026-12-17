import type { SectionId } from '../data/portfolioData';

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface CameraPose {
  position: Vec3Tuple;
  target: Vec3Tuple;
  fov: number;
}

export const SECTION_ORDER: SectionId[] = [
  'home',
  'about',
  'skills',
  'projects',
  'education',
  'certificates',
  'services',
  'contact',
];

export const ZONE_Z_POSITIONS: Record<SectionId, number> = {
  home: 0,
  about: -26,
  skills: -54,
  projects: -86,
  education: -118,
  certificates: -152,
  services: -186,
  contact: -220,
};

// Camera poses are tuned so each zone's 3D centerpiece frames cleanly on the right/center-right
// while the floating editorial headline & primary CTA occupy the unobstructed left lane.
export const SECTION_CAMERA_POSES: Record<SectionId, CameraPose> = {
  home: {
    position: { x: 2.95, y: 2.2, z: 8.35 },
    target: { x: -0.55, y: 0.95, z: -0.2 },
    fov: 44,
  },
  about: {
    position: { x: -0.75, y: 1.95, z: -15.6 },
    target: { x: -0.1, y: 0.95, z: -26 },
    fov: 42,
  },
  skills: {
    position: { x: -2.0, y: 2.95, z: -43.2 },
    target: { x: -1.9, y: 1.75, z: -54 },
    fov: 44,
  },
  projects: {
    position: { x: -2.15, y: 2.45, z: -74.6 },
    target: { x: -1.9, y: 1.65, z: -86 },
    fov: 44,
  },
  education: {
    position: { x: -2.15, y: 2.65, z: -107.0 },
    target: { x: -1.35, y: 1.65, z: -123 },
    fov: 45,
  },
  certificates: {
    position: { x: -2.1, y: 2.35, z: -139.4 },
    target: { x: -1.85, y: 1.55, z: -152 },
    fov: 44,
  },
  services: {
    position: { x: -1.6, y: 2.45, z: -172.4 },
    target: { x: -1.2, y: 1.75, z: -186 },
    fov: 46,
  },
  contact: {
    position: { x: -3.2, y: 2.25, z: -210.2 },
    target: { x: -2.4, y: 1.85, z: -220 },
    fov: 43,
  },
};

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

/**
 * C2-continuous quintic smootherstep (zero velocity and zero acceleration at endpoints).
 */
export function quinticEase(value: number): number {
  const t = clamp01(value);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/**
 * Computes a continuous cinematic camera pose along the 8-section automotive corridor.
 * Between section centers, introduces a subtle dolly zoom-out arc (+Y, +Z pull-back, wider FOV)
 * so transitions reveal the surrounding 3D environment before zooming cleanly into the next zone.
 */
export function interpolateCorridorPose(scrollProgress: number): CameraPose {
  const clamped = clamp01(scrollProgress);
  const maxIdx = SECTION_ORDER.length - 1;
  const scaled = clamped * maxIdx;
  const i0 = Math.min(Math.floor(scaled), maxIdx);
  const i1 = Math.min(i0 + 1, maxIdx);
  const localT = scaled - i0;

  const p0 = SECTION_CAMERA_POSES[SECTION_ORDER[i0]];
  const p1 = SECTION_CAMERA_POSES[SECTION_ORDER[i1]];

  const smoothT = quinticEase(localT);
  const zoomOutArc = i0 === i1 ? 0 : Math.sin(smoothT * Math.PI);

  return {
    position: {
      x: lerp(p0.position.x, p1.position.x, smoothT),
      y: lerp(p0.position.y, p1.position.y, smoothT) + zoomOutArc * 1.45,
      z: lerp(p0.position.z, p1.position.z, smoothT) + zoomOutArc * 3.2,
    },
    target: {
      x: lerp(p0.target.x, p1.target.x, smoothT),
      y: lerp(p0.target.y, p1.target.y, smoothT),
      z: lerp(p0.target.z, p1.target.z, smoothT),
    },
    fov: lerp(p0.fov, p1.fov, smoothT) + zoomOutArc * 5.0,
  };
}

/**
 * Adapts a corridor or focus CameraPose for narrow portrait viewports (mobile / narrow tablets)
 * so the 3D subject stays centered and unclipped while leaving desktop (aspect >= 0.85) untouched.
 */
export function adaptCameraPoseForViewport(pose: CameraPose, aspectRatio: number): CameraPose {
  if (!Number.isFinite(aspectRatio) || aspectRatio >= 0.85) {
    return pose;
  }
  const narrowFactor = clamp01((0.85 - Math.max(0.35, aspectRatio)) / 0.45);
  return {
    position: {
      x: lerp(pose.position.x, 0.15, narrowFactor * 0.65),
      y: pose.position.y + narrowFactor * 0.2,
      z: pose.position.z + narrowFactor * 1.5,
    },
    target: {
      x: lerp(pose.target.x, 0.15, narrowFactor * 0.72),
      y: pose.target.y,
      z: pose.target.z,
    },
    fov: pose.fov + narrowFactor * 14,
  };
}

/**
 * Hides the 3D background portrait stage on mobile/tablet viewports (< 1024px)
 * where a dedicated portrait showcase is rendered between Home and About.
 */
export function shouldShowBackgroundPortrait(viewportWidth: number): boolean {
  if (!Number.isFinite(viewportWidth)) return true;
  return viewportWidth >= 1024;
}

/**
 * Computes dynamic 360-degree circular carousel radius & placement for N certificates.
 * Scales smoothly whether N = 8, 10, 20, or more so frames never intersect.
 */
export function computeCarouselLayout(count: number, minCardSpacing = 3.2): {
  radius: number;
  cardWidth: number;
  cardHeight: number;
  stepAngle: number;
} {
  const safeCount = Math.max(1, count);
  const cardWidth = safeCount > 14 ? 2.4 : 2.85;
  const cardHeight = cardWidth * 0.72;
  const minCircumference = safeCount * Math.max(minCardSpacing, cardWidth + 0.55);
  const radius = Math.max(5.2, minCircumference / (2 * Math.PI));
  return {
    radius,
    cardWidth,
    cardHeight,
    stepAngle: (Math.PI * 2) / safeCount,
  };
}

/**
 * Computes the 3D position and Y-rotation for an individual project panel
 * arranged along a curved showroom arc in Zone 4.
 */
export function computeProjectPanelTransform(
  index: number,
  total: number,
  zoneZ = ZONE_Z_POSITIONS.projects,
): { x: number; y: number; z: number; rotY: number } {
  const safeTotal = Math.max(1, total);
  const mid = (safeTotal - 1) / 2;
  const offset = index - mid;
  const arcSpread = 0.28;
  const angle = offset * arcSpread;
  const arcRadius = 11.5;

  return {
    x: Math.sin(angle) * arcRadius,
    y: 1.78,
    z: zoneZ + (arcRadius - Math.cos(angle) * arcRadius) - 1.5,
    rotY: -angle * 0.85,
  };
}

/**
 * Computes a close-up inspection camera pose when the user selects a specific project in the 3D Showroom.
 */
export function getProjectFocusPose(index: number, total: number): CameraPose {
  const panel = computeProjectPanelTransform(index, total);
  const normalX = Math.sin(panel.rotY);
  const normalZ = Math.cos(panel.rotY);
  const dist = 6.0;

  return {
    position: {
      x: panel.x + normalX * dist,
      y: panel.y + 0.15,
      z: panel.z + normalZ * dist,
    },
    target: {
      x: panel.x,
      y: panel.y - 0.85,
      z: panel.z,
    },
    fov: 38,
  };
}

/**
 * Normalizes carousel angle difference into [-PI, PI] to determine which certificate is front-center.
 */
export function shortestAngleDiff(a: number, b: number): number {
  let diff = ((a - b + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export function getFrontCertificateIndex(rotationY: number, count: number): number {
  if (count <= 0) return 0;
  const step = (Math.PI * 2) / count;
  let bestIdx = 0;
  let bestAbs = Infinity;
  for (let i = 0; i < count; i++) {
    const worldAngle = shortestAngleDiff(rotationY + i * step, 0);
    const abs = Math.abs(worldAngle);
    if (abs < bestAbs) {
      bestAbs = abs;
      bestIdx = i;
    }
  }
  return bestIdx;
}

export const HOME_ABOUT_PORTAL_Z = -9.5;

/**
 * Computes smooth door-opening factor [0..1] between Home (scroll = 0)
 * and About (scroll = 1/7). Doors stay closed at Home (0), smoothly open as
 * the camera approaches and passes through the portal toward About (1), and
 * smoothly close again when returning back to Home (0).
 */
export function computeHomeAboutDoorOpen(scrollProgress: number): {
  openAmount: number;
  doorState: 'closed' | 'opening' | 'open';
} {
  const step = 1 / Math.max(1, SECTION_ORDER.length - 1);
  const ratio = clamp01(scrollProgress / step);
  // Doors start closed at Home (<= 0.06), smoothly part open through 0.06..0.58, stay open in About (>= 0.58)
  const raw = clamp01((ratio - 0.06) / 0.52);
  const smooth = quinticEase(raw);
  const doorState = smooth <= 0.02 ? 'closed' : smooth >= 0.98 ? 'open' : 'opening';
  return { openAmount: smooth, doorState };
}

export type SkillCategoryFilter = 'All' | 'Frontend' | 'Backend & Data' | 'Languages' | 'Tools & AI';

export function filterSkillsByCategory<T extends { category: string }>(
  skills: T[],
  filter: SkillCategoryFilter,
): T[] {
  if (filter === 'All') return skills;
  return skills.filter((s) => s.category === filter);
}

export type CertificateCategoryFilter = 'All' | 'Internship' | 'Course' | 'Hackathon' | 'Workshop';

export function filterCertificatesByCategory<T extends { category: string }>(
  certificates: T[],
  filter: CertificateCategoryFilter,
): T[] {
  if (filter === 'All') return certificates;
  return certificates.filter((c) => c.category === filter);
}

