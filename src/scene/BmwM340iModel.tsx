import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createM340iCabinGeometry,
  createM340iLowerBodyGeometry,
  createPerformanceTireGeometry,
  M340I_PAINTS,
  type M340iPaintId,
} from '../utils/bmwM340iGeometry';

interface BmwM340iModelProps {
  paintId?: M340iPaintId;
  spinWheels?: boolean;
  headlightsOn?: boolean;
  reducedMotion?: boolean;
  isLight?: boolean;
  scale?: number;
}

const _upVec = new THREE.Vector3(0, 1, 0);

function computeSegmentTransform(
  start: [number, number, number],
  end: [number, number, number],
): { position: [number, number, number]; quaternion: THREE.Quaternion; length: number } {
  const s = new THREE.Vector3(...start);
  const e = new THREE.Vector3(...end);
  const dir = new THREE.Vector3().subVectors(e, s);
  const length = dir.length();
  const mid = new THREE.Vector3().addVectors(s, e).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(_upVec, dir.normalize());
  return { position: [mid.x, mid.y, mid.z], quaternion: quat, length };
}

const AXLE_WHEELS: { pos: [number, number, number]; side: -1 | 1; front: boolean }[] = [
  { pos: [-0.83, 0.345, 1.43], side: -1, front: true },
  { pos: [0.83, 0.345, 1.43], side: 1, front: true },
  { pos: [-0.84, 0.345, -1.42], side: -1, front: false },
  { pos: [0.84, 0.345, -1.42], side: 1, front: false },
];

function createBmwRoundelTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const cx = 128;
  const cy = 128;

  ctx.clearRect(0, 0, 256, 256);

  // Outer chrome rim
  ctx.beginPath();
  ctx.arc(cx, cy, 124, 0, Math.PI * 2);
  ctx.fillStyle = '#D4DAE6';
  ctx.fill();

  // Black ring
  ctx.beginPath();
  ctx.arc(cx, cy, 114, 0, Math.PI * 2);
  ctx.fillStyle = '#0B0C10';
  ctx.fill();

  // Inner chrome divider
  ctx.beginPath();
  ctx.arc(cx, cy, 74, 0, Math.PI * 2);
  ctx.fillStyle = '#D4DAE6';
  ctx.fill();

  // Four blue & white quarters
  const r = 68;
  const drawQuarter = (start: number, end: number, color: string) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, start, end);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };
  drawQuarter(Math.PI, Math.PI * 1.5, '#1D74D6');
  drawQuarter(Math.PI * 1.5, Math.PI * 2, '#F8FAFC');
  drawQuarter(0, Math.PI * 0.5, '#1D74D6');
  drawQuarter(Math.PI * 0.5, Math.PI, '#F8FAFC');

  // Subtle BMW lettering
  ctx.fillStyle = '#E2E8F0';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('B', 74, 48);
  ctx.fillText('M', 128, 30);
  ctx.fillText('W', 182, 48);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createKidneyMeshTexture(trimHex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#050508';
  ctx.fillRect(0, 0, 512, 256);

  // Subtle dark Cerium / Satin Y-mesh diamond pattern
  ctx.strokeStyle = trimHex;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 3;
  const stepX = 42;
  const stepY = 32;
  for (let y = -stepY; y < 280; y += stepY) {
    for (let x = -stepX; x < 540; x += stepX) {
      const offsetX = Math.floor(y / stepY) % 2 === 0 ? 0 : stepX * 0.5;
      const px = x + offsetX;
      ctx.beginPath();
      ctx.moveTo(px - 10, y);
      ctx.lineTo(px, y + 10);
      ctx.lineTo(px + 10, y);
      ctx.moveTo(px, y + 10);
      ctx.lineTo(px, y + 20);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1.0;

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createM340iBadgeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 128);

  // M tri-color slanted stripes
  const drawStripe = (x: number, color: string) => {
    ctx.beginPath();
    ctx.moveTo(x + 18, 28);
    ctx.lineTo(x + 42, 28);
    ctx.lineTo(x + 22, 100);
    ctx.lineTo(x - 2, 100);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };
  drawStripe(24, '#38BDF8');
  drawStripe(54, '#1D4ED8');
  drawStripe(84, '#E11D48');

  ctx.fillStyle = '#E5E7EB';
  ctx.font = 'bold 64px sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('M340i', 138, 68);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 512);
  const grad = ctx.createRadialGradient(128, 256, 24, 128, 256, 124);
  grad.addColorStop(0, 'rgba(0,0,0,0.92)');
  grad.addColorStop(0.65, 'rgba(0,0,0,0.52)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.scale(1, 2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  ctx.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export function BmwM340iModel({
  paintId = 'brooklyn-grey',
  spinWheels = false,
  headlightsOn = true,
  reducedMotion = false,
  scale = 1,
}: BmwM340iModelProps) {
  const wheelRefs = useRef<(THREE.Group | null)[]>([]);
  const drlMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const paint = useMemo(
    () => M340I_PAINTS.find((p) => p.id === paintId) ?? M340I_PAINTS[0],
    [paintId],
  );

  const { bodyGeo, cabinGeo, tireGeo, roundelTex, badgeTex, shadowTex } = useMemo(() => {
    return {
      bodyGeo: createM340iLowerBodyGeometry(),
      cabinGeo: createM340iCabinGeometry(),
      tireGeo: createPerformanceTireGeometry(0.345, 0.245, 0.24),
      roundelTex: createBmwRoundelTexture(),
      badgeTex: createM340iBadgeTexture(),
      shadowTex: createContactShadowTexture(),
    };
  }, []);

  const kidneyMeshTex = useMemo(() => createKidneyMeshTexture(paint.trimHex), [paint.trimHex]);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      cabinGeo.dispose();
      tireGeo.dispose();
      roundelTex.dispose();
      badgeTex.dispose();
      shadowTex.dispose();
    };
  }, [bodyGeo, cabinGeo, tireGeo, roundelTex, badgeTex, shadowTex]);

  useEffect(() => {
    return () => {
      kidneyMeshTex.dispose();
    };
  }, [kidneyMeshTex]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = state.clock.elapsedTime;
    if (!reducedMotion && spinWheels) {
      for (const w of wheelRefs.current) {
        if (w) w.rotation.x += dt * 1.45;
      }
    }
    if (drlMatRef.current) {
      const targetIntensity = headlightsOn
        ? reducedMotion
          ? 2.4
          : 2.35 + Math.sin(t * 2.2) * 0.35
        : 0.45;
      drlMatRef.current.emissiveIntensity = targetIntensity;
    }
  });

  const trimColor = paint.trimHex;
  const paintColor = paint.bodyHex;

  return (
    <group scale={scale}>
      {/* Grounding Contact Shadow */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.5, 5.4]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={0.88} />
      </mesh>

      {/* ========= PRIMARY SCULPTED CHASSIS & GREENHOUSE ========= */}
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={paintColor}
          metalness={paint.metalness}
          roughness={paint.roughness}
          clearcoat={1.0}
          clearcoatRoughness={0.05}
          envMapIntensity={0.95}
        />
      </mesh>

      {/* Dark Smoked Optical Glass Greenhouse */}
      <mesh geometry={cabinGeo} castShadow>
        <meshPhysicalMaterial
          color="#0A0D16"
          metalness={0.18}
          roughness={0.04}
          clearcoat={1.0}
          clearcoatRoughness={0.03}
          transparent
          opacity={0.84}
          envMapIntensity={1.15}
        />
      </mesh>

      {/* Sculpted Interior Cockpit Silhouette (Dashboard, Curved iDrive Display, M Seats) */}
      <group>
        <mesh position={[0, 0.92, 0.25]} rotation={[-0.12, 0, 0]}>
          <boxGeometry args={[1.28, 0.16, 0.38]} />
          <meshStandardMaterial color="#14111B" roughness={0.75} metalness={0.1} />
        </mesh>
        {/* Curved BMW iDrive Screen Glow */}
        <mesh position={[0.04, 1.04, 0.26]} rotation={[-0.18, 0, 0]}>
          <boxGeometry args={[0.72, 0.14, 0.03]} />
          <meshStandardMaterial
            color="#2D1B4E"
            emissive="#A855F7"
            emissiveIntensity={0.85}
            roughness={0.2}
          />
        </mesh>
        {/* Left & Right M Sport Bucket Seats */}
        {[-0.34, 0.34].map((sx, i) => (
          <group key={i} position={[sx, 0.98, -0.32]} rotation={[-0.18, 0, 0]}>
            <mesh>
              <boxGeometry args={[0.38, 0.44, 0.14]} />
              <meshStandardMaterial color="#181222" roughness={0.68} />
            </mesh>
            <mesh position={[0, 0.28, -0.02]}>
              <boxGeometry args={[0.24, 0.18, 0.1]} />
              <meshStandardMaterial color="#1E162B" roughness={0.62} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Body-Colored Roof Cap + Exact Vector-Aligned Shadowline Pillars & Hofmeister Kink */}
      <mesh position={[0, 1.42, -0.26]} castShadow>
        <boxGeometry args={[1.14, 0.032, 0.92]} />
        <meshPhysicalMaterial
          color={paintColor}
          metalness={paint.metalness}
          roughness={paint.roughness}
          clearcoat={1.0}
          envMapIntensity={0.68}
        />
      </mesh>
      {/* Roof Shark-Fin Antenna */}
      <mesh position={[0, 1.455, -0.78]} rotation={[-0.25, 0, 0]}>
        <coneGeometry args={[0.042, 0.13, 4]} />
        <meshPhysicalMaterial color="#111118" metalness={0.65} roughness={0.2} clearcoat={1} />
      </mesh>

      {/* Flush A, B, and Hofmeister-Kink C Pillars */}
      {[-1, 1].map((side) => {
        const aPillar = computeSegmentTransform(
          [side * 0.72, 0.92, 0.80],
          [side * 0.57, 1.39, 0.16],
        );
        const bPillar = computeSegmentTransform(
          [side * 0.77, 0.90, -0.18],
          [side * 0.59, 1.41, -0.18],
        );
        const cPillar = computeSegmentTransform(
          [side * 0.71, 0.94, -1.68],
          [side * 0.58, 1.38, -0.82],
        );
        return (
          <group key={side}>
            {/* A-pillar */}
            <mesh position={aPillar.position} quaternion={aPillar.quaternion}>
              <boxGeometry args={[0.05, aPillar.length, 0.065]} />
              <meshStandardMaterial color="#0C0B10" metalness={0.75} roughness={0.2} />
            </mesh>
            {/* B-pillar */}
            <mesh position={bPillar.position} quaternion={bPillar.quaternion}>
              <boxGeometry args={[0.04, bPillar.length, 0.10]} />
              <meshStandardMaterial color="#0C0B10" metalness={0.75} roughness={0.2} />
            </mesh>
            {/* Hofmeister Kink C-pillar */}
            <mesh position={cPillar.position} quaternion={cPillar.quaternion}>
              <boxGeometry args={[0.055, cPillar.length, 0.16]} />
              <meshPhysicalMaterial
                color={paintColor}
                metalness={paint.metalness}
                roughness={paint.roughness}
                clearcoat={1}
                envMapIntensity={0.68}
              />
            </mesh>
            {/* Side M-Performance Twin-Stalk Mirrors */}
            <group position={[side * 0.85, 0.94, 0.52]}>
              <mesh position={[side * -0.05, -0.02, 0]} rotation={[0, 0, side * -0.35]}>
                <boxGeometry args={[0.12, 0.028, 0.045]} />
                <meshStandardMaterial color="#12101A" metalness={0.75} roughness={0.22} />
              </mesh>
              <mesh position={[side * 0.03, 0.01, -0.02]} rotation={[0, side * -0.18, 0]}>
                <boxGeometry args={[0.15, 0.088, 0.11]} />
                <meshPhysicalMaterial
                  color={trimColor}
                  metalness={0.78}
                  roughness={0.2}
                  clearcoat={1}
                />
              </mesh>
            </group>
            {/* Side Rocker Blade Extension & Subtle Fender Breather */}
            <mesh position={[side * 0.87, 0.19, 0.0]}>
              <boxGeometry args={[0.065, 0.042, 2.02]} />
              <meshStandardMaterial color="#100E16" metalness={0.55} roughness={0.32} />
            </mesh>
            <mesh position={[side * 0.88, 0.54, 0.96]}>
              <boxGeometry args={[0.02, 0.14, 0.055]} />
              <meshStandardMaterial color={trimColor} metalness={0.82} roughness={0.24} />
            </mesh>
          </group>
        );
      })}

      {/* Sculpted Hood Power Creases */}
      {[-0.29, 0.29].map((hx, i) => (
        <mesh key={i} position={[hx, 0.835, 1.52]} rotation={[0.16, i === 0 ? 0.04 : -0.04, 0]}>
          <boxGeometry args={[0.14, 0.025, 1.08]} />
          <meshPhysicalMaterial
            color={paintColor}
            metalness={paint.metalness}
            roughness={paint.roughness}
            clearcoat={1}
            envMapIntensity={0.68}
          />
        </mesh>
      ))}

      {/* Front & Rear BMW Roundel Emblems */}
      <mesh position={[0, 0.715, 2.255]} rotation={[-1.36, 0, 0]}>
        <circleGeometry args={[0.048, 24]} />
        <meshBasicMaterial map={roundelTex} />
      </mesh>
      <mesh position={[0, 0.92, -2.26]} rotation={[-1.24, Math.PI, 0]}>
        <circleGeometry args={[0.045, 24]} />
        <meshBasicMaterial map={roundelTex} />
      </mesh>

      {/* ========= SIGNATURE M340i FRONT FASCIA ========= */}
      {/* Connected Twin Kidney Mesh Grille cleanly recessed into nose */}
      <group position={[0, 0.52, 2.325]}>
        {/* Outer Satin Cerium / Shadow Surround Frame */}
        <mesh position={[0, 0, -0.015]}>
          <boxGeometry args={[0.84, 0.25, 0.035]} />
          <meshStandardMaterial color={trimColor} metalness={0.82} roughness={0.22} />
        </mesh>
        {/* Center Kidney Bridge */}
        <mesh position={[0, 0, 0.008]}>
          <boxGeometry args={[0.042, 0.21, 0.02]} />
          <meshStandardMaterial color={trimColor} metalness={0.82} roughness={0.22} />
        </mesh>
        {/* Left & Right Dark Diamond Mesh Faces */}
        {[-0.205, 0.205].map((kx, i) => (
          <mesh key={i} position={[kx, 0, 0.006]}>
            <planeGeometry args={[0.35, 0.195]} />
            <meshStandardMaterial map={kidneyMeshTex} roughness={0.42} metalness={0.55} />
          </mesh>
        ))}
      </group>

      {/* M Sport Lower Bumper Intake + Flush Air Curtains + Gloss Front Lip Splitter */}
      <mesh position={[0, 0.28, 2.33]}>
        <boxGeometry args={[0.88, 0.12, 0.03]} />
        <meshStandardMaterial color="#07070B" roughness={0.65} metalness={0.25} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.56, 0.33, 2.25]} rotation={[0, side * 0.34, 0]}>
          <mesh>
            <boxGeometry args={[0.24, 0.15, 0.04]} />
            <meshStandardMaterial color="#08080C" roughness={0.6} metalness={0.3} />
          </mesh>
          <mesh position={[0, 0.01, 0.022]}>
            <boxGeometry args={[0.20, 0.022, 0.015]} />
            <meshStandardMaterial color={trimColor} metalness={0.85} roughness={0.22} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.175, 2.27]}>
        <boxGeometry args={[1.42, 0.032, 0.16]} />
        <meshStandardMaterial color="#0F0D16" metalness={0.7} roughness={0.26} />
      </mesh>

      {/* Iconic Twin-L BMW Laser / Angel-Eye LED Headlights */}
      {[-1, 1].map((side, idx) => (
        <group key={side} position={[side * 0.56, 0.59, 2.21]} rotation={[0, side * 0.34, 0]}>
          {/* Dark Headlight Housing */}
          <mesh>
            <boxGeometry args={[0.33, 0.105, 0.10]} />
            <meshPhysicalMaterial color="#08080E" metalness={0.8} roughness={0.12} clearcoat={1} />
          </mesh>
          {/* Twin Projector Lenses */}
          {[-0.075, 0.075].map((lx, p) => (
            <mesh key={p} position={[lx, 0.008, 0.048]}>
              <cylinderGeometry args={[0.028, 0.028, 0.02, 16]} />
              <meshStandardMaterial
                color="#FFFFFF"
                emissive={headlightsOn ? '#F8FAFC' : '#64748B'}
                emissiveIntensity={headlightsOn ? 2.2 : 0.3}
              />
            </mesh>
          ))}
          {/* Signature Double-L DRL Light Guides */}
          {[-0.075, 0.065].map((lx, d) => (
            <group key={d} position={[lx, -0.026, 0.052]}>
              <mesh>
                <boxGeometry args={[0.11, 0.014, 0.014]} />
                <meshStandardMaterial
                  ref={idx === 0 && d === 0 ? drlMatRef : undefined}
                  color="#FFFDF7"
                  emissive="#FFF4DB"
                  emissiveIntensity={headlightsOn ? 2.4 : 0.45}
                />
              </mesh>
              <mesh position={[side * 0.048, 0.025, 0]}>
                <boxGeometry args={[0.014, 0.052, 0.014]} />
                <meshStandardMaterial
                  color="#FFFDF7"
                  emissive="#FFF4DB"
                  emissiveIntensity={headlightsOn ? 2.4 : 0.45}
                />
              </mesh>
            </group>
          ))}
          {/* Crisp LCI BMW Adaptive LED Accent Strip */}
          <mesh position={[side * -0.12, 0.038, 0.048]}>
            <boxGeometry args={[0.08, 0.012, 0.014]} />
            <meshStandardMaterial
              color="#E2E8F0"
              emissive="#F8FAFC"
              emissiveIntensity={headlightsOn ? 1.15 : 0.2}
            />
          </mesh>
        </group>
      ))}

      {/* ========= SIGNATURE M340i REAR FASCIA ========= */}
      {/* Carbon-Black M Lip Spoiler */}
      <mesh position={[0, 0.96, -2.22]}>
        <boxGeometry args={[1.32, 0.032, 0.11]} />
        <meshPhysicalMaterial color="#110F18" metalness={0.78} roughness={0.18} clearcoat={1} />
      </mesh>

      {/* Rear M340i Trunk Decklid Badge */}
      <mesh position={[0.42, 0.85, -2.33]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.22, 0.055]} />
        <meshBasicMaterial map={badgeTex} transparent />
      </mesh>

      {/* 3D Smoked L-Shaped OLED Taillights */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.54, 0.81, -2.28]} rotation={[0, side * -0.22, 0]}>
          <mesh>
            <boxGeometry args={[0.38, 0.10, 0.06]} />
            <meshPhysicalMaterial color="#140812" metalness={0.6} roughness={0.12} clearcoat={1} />
          </mesh>
          {/* Main glowing horizontal blade */}
          <mesh position={[0, -0.022, -0.032]}>
            <boxGeometry args={[0.34, 0.022, 0.014]} />
            <meshStandardMaterial color="#FF1E56" emissive="#FF1E56" emissiveIntensity={2.3} />
          </mesh>
          {/* Outer L vertical tick */}
          <mesh position={[side * 0.155, 0.015, -0.032]}>
            <boxGeometry args={[0.024, 0.068, 0.014]} />
            <meshStandardMaterial color="#FF1E56" emissive="#FF1E56" emissiveIntensity={2.3} />
          </mesh>
        </group>
      ))}

      {/* Rear Sport Diffuser with Vertical Aero Fins & Dual Trapezoidal M340i Exhausts */}
      <mesh position={[0, 0.29, -2.28]}>
        <boxGeometry args={[1.34, 0.14, 0.07]} />
        <meshStandardMaterial color="#100E18" metalness={0.6} roughness={0.35} />
      </mesh>
      {[-0.20, -0.06, 0.06, 0.20].map((fx, i) => (
        <mesh key={i} position={[fx, 0.26, -2.31]}>
          <boxGeometry args={[0.02, 0.11, 0.05]} />
          <meshStandardMaterial color="#1E1A28" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}
      {[-0.49, 0.49].map((ex, i) => (
        <group key={i} position={[ex, 0.29, -2.29]}>
          <mesh>
            <boxGeometry args={[0.21, 0.075, 0.065]} />
            <meshStandardMaterial color={trimColor} metalness={0.88} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0, -0.03]}>
            <boxGeometry args={[0.17, 0.048, 0.025]} />
            <meshStandardMaterial color="#060608" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* ========= WHEEL WELL LINERS & 4x BMW M792M 19" PERFORMANCE WHEELS ========= */}
      {AXLE_WHEELS.map((w, idx) => (
        <group key={idx} position={w.pos}>
          {/* Inner dark fender liner tub */}
          <mesh position={[w.side * -0.14, 0.03, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.39, 0.39, 0.22, 20]} />
            <meshStandardMaterial color="#09080D" roughness={0.92} metalness={0.05} />
          </mesh>

          {/* M Sport Red Brake Caliper (matching Brooklyn Grey LCI M340i) */}
          <mesh position={[w.side * -0.04, 0.06, w.front ? -0.15 : 0.15]}>
            <boxGeometry args={[0.08, 0.14, 0.11]} />
            <meshPhysicalMaterial color="#DC2626" metalness={0.68} roughness={0.22} clearcoat={1} />
          </mesh>

          {/* Wheel & Rotor Assembly */}
          <group
            ref={(el) => {
              wheelRefs.current[idx] = el;
            }}
          >
            {/* Sculpted Lathe Performance Tire */}
            <mesh geometry={tireGeo} castShadow>
              <meshStandardMaterial color="#121217" roughness={0.86} metalness={0.05} />
            </mesh>

            {/* Ventilated Brake Disc Rotor */}
            <mesh position={[w.side * -0.02, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.21, 0.21, 0.035, 24]} />
              <meshStandardMaterial color="#9CA3AF" metalness={0.92} roughness={0.28} />
            </mesh>

            {/* Satin Jet-Black Inner Rim Barrel */}
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.246, 0.246, 0.20, 28, 1, true]} />
              <meshStandardMaterial color="#0F1015" metalness={0.84} roughness={0.26} side={THREE.DoubleSide} />
            </mesh>

            {/* Outer Satin-Black Rim Lip */}
            <mesh position={[w.side * 0.105, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.24, 0.014, 10, 32]} />
              <meshStandardMaterial color="#1C1E26" metalness={0.88} roughness={0.22} />
            </mesh>

            {/* 5 Twin-Y (10-Spoke) Jet-Black BMW M792M Alloy Spokes */}
            {[0, 1, 2, 3, 4].map((s) => {
              const baseAngle = (s / 5) * Math.PI * 2;
              return (
                <group key={s} rotation={[baseAngle, 0, 0]} position={[w.side * 0.095, 0, 0]}>
                  <mesh position={[0, 0.125, 0.032]} rotation={[0.24, 0, 0]}>
                    <boxGeometry args={[0.022, 0.22, 0.024]} />
                    <meshStandardMaterial color="#161820" metalness={0.86} roughness={0.24} />
                  </mesh>
                  <mesh position={[0, 0.125, -0.032]} rotation={[-0.24, 0, 0]}>
                    <boxGeometry args={[0.022, 0.22, 0.024]} />
                    <meshStandardMaterial color="#161820" metalness={0.86} roughness={0.24} />
                  </mesh>
                </group>
              );
            })}

            {/* Center Hub + BMW Roundel Center Cap */}
            <mesh position={[w.side * 0.10, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.068, 0.068, 0.03, 18]} />
              <meshStandardMaterial color="#20222A" metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh
              position={[w.side * 0.118, 0, 0]}
              rotation={[0, w.side > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
            >
              <circleGeometry args={[0.046, 20]} />
              <meshBasicMaterial map={roundelTex} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}
