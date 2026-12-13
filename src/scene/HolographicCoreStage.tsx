import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface HolographicCoreStageProps {
  variant: 'home' | 'about';
  isLight?: boolean;
  reducedMotion?: boolean;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);

  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 118);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.3)');
  grad.addColorStop(0.9, 'rgba(0, 0, 0, 0.06)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createCoreHudTexture(
  variant: 'home' | 'about',
  isLight: boolean,
): THREE.CanvasTexture {
  const w = 512;
  const h = 640;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const primary = variant === 'home' ? '#FF32C8' : '#D9A441';
  const secondary = variant === 'home' ? '#7E22CE' : '#A855F7';
  const rim = variant === 'home' ? '#D9A441' : '#FF32C8';

  const grad = ctx.createRadialGradient(w * 0.5, h * 0.48, 24, w * 0.5, h * 0.5, 390);
  grad.addColorStop(0, variant === 'home' ? '#2A0F4A' : '#2D1A12');
  grad.addColorStop(0.65, '#120A1E');
  grad.addColorStop(1, isLight ? '#181029' : '#06040A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Architectural telemetry grid
  ctx.strokeStyle = `${primary}28`;
  ctx.lineWidth = 1;
  for (let y = 32; y < h; y += 32) {
    ctx.beginPath();
    ctx.moveTo(20, y);
    ctx.lineTo(w - 20, y);
    ctx.stroke();
  }
  for (let x = 32; x < w; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 20);
    ctx.lineTo(x, h - 20);
    ctx.stroke();
  }

  // Concentric geometric reticle rings
  ctx.strokeStyle = primary;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.5, 138, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = rim;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.5, 166, 0.3, Math.PI * 1.7);
  ctx.stroke();

  // Outer sleek frame + corner brackets
  ctx.strokeStyle = primary;
  ctx.lineWidth = 5;
  ctx.strokeRect(14, 14, w - 28, h - 28);

  ctx.strokeStyle = rim;
  ctx.lineWidth = 9;
  const b = 42;
  ctx.beginPath();
  ctx.moveTo(14, 14 + b);
  ctx.lineTo(14, 14);
  ctx.lineTo(14 + b, 14);
  ctx.moveTo(w - 14 - b, 14);
  ctx.lineTo(w - 14, 14);
  ctx.lineTo(w - 14, 14 + b);
  ctx.moveTo(14, h - 14 - b);
  ctx.lineTo(14, h - 14);
  ctx.lineTo(14 + b, h - 14);
  ctx.moveTo(w - 14 - b, h - 14);
  ctx.lineTo(w - 14, h - 14);
  ctx.lineTo(w - 14, h - 14 - b);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = `${secondary}B8`;
  ctx.fillRect(34, 30, w - 68, 34);
  ctx.font = 'bold 16px monospace';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(
    variant === 'home' ? 'DEVELOPER COMMAND CORE' : 'IDENTITY PRISM CHAMBER',
    w * 0.5,
    53,
  );

  ctx.font = 'bold 26px sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('DHINESH JAYAVEL', w * 0.5, h - 118);

  ctx.font = 'bold 15px monospace';
  ctx.fillStyle = rim;
  ctx.fillText(
    variant === 'home'
      ? 'FULL STACK · UI/UX · AI & ML'
      : 'B.TECH IT · 2024–2028 · CGPA 7.5',
    w * 0.5,
    h - 86,
  );

  ctx.font = '13px monospace';
  ctx.fillStyle = '#D7CEE6';
  ctx.fillText(
    variant === 'home'
      ? 'INTERACTIVE 3D SHOWCASE'
      : 'HINDUSTHAN COLLEGE · COIMBATORE',
    w * 0.5,
    h - 56,
  );
  ctx.textAlign = 'left';

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const _worldPos = new THREE.Vector3();

/**
 * Pure futuristic 3D developer core & holographic HUD stage (no personal photos or cars).
 */
export function HolographicCoreStage({
  variant,
  isLight = false,
  reducedMotion = false,
}: HolographicCoreStageProps) {
  const { invalidate } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const coreMeshRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const nodesRef = useRef<THREE.Group>(null);

  const shadowTex = useMemo(() => createContactShadowTexture(), []);
  const hudTex = useMemo(
    () => createCoreHudTexture(variant, isLight),
    [variant, isLight],
  );

  useEffect(() => {
    return () => {
      shadowTex.dispose();
    };
  }, [shadowTex]);

  useEffect(() => {
    invalidate();
    return () => {
      hudTex.dispose();
    };
  }, [hudTex, invalidate]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = state.clock.elapsedTime;

    const grp = groupRef.current;
    if (grp) {
      const dx = state.camera.position.x - grp.getWorldPosition(_worldPos).x;
      const dz = state.camera.position.z - _worldPos.z;
      const yawToCam = Math.atan2(dx, Math.max(1.5, dz)) * 0.42;
      const swayYaw = !reducedMotion ? Math.sin(t * 0.72) * 0.12 : 0;
      grp.rotation.y = yawToCam + swayYaw;
      if (!reducedMotion) {
        grp.position.y = Math.sin(t * 1.45) * 0.085;
      }
    }

    if (!reducedMotion) {
      if (coreMeshRef.current) {
        coreMeshRef.current.rotation.y += dt * 0.65;
        coreMeshRef.current.rotation.x = Math.sin(t * 0.9) * 0.22;
      }
      if (innerRingRef.current) {
        innerRingRef.current.rotation.z += dt * 0.7;
        innerRingRef.current.rotation.x = 1.2 + Math.sin(t * 0.8) * 0.15;
      }
      if (outerRingRef.current) {
        outerRingRef.current.rotation.z -= dt * 0.45;
        outerRingRef.current.rotation.y = Math.cos(t * 0.7) * 0.28;
      }
      if (nodesRef.current) {
        nodesRef.current.rotation.y -= dt * 0.55;
      }
    }
  });

  const primaryHex = variant === 'home' ? '#FF32C8' : '#D9A441';
  const secondaryHex = variant === 'home' ? '#7E22CE' : '#9E5CFF';
  const rimHex = variant === 'home' ? '#D9A441' : '#FF32C8';

  return (
    <group ref={groupRef}>
      {/* Grounding Contact Shadow */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.9, 2.0]} />
        <meshBasicMaterial
          map={shadowTex}
          transparent
          depthWrite={false}
          opacity={isLight ? 0.5 : 0.82}
        />
      </mesh>

      {/* Architectural Holographic Display Backdrop */}
      <group position={[0, 1.62, -0.28]}>
        <mesh castShadow>
          <boxGeometry args={[2.32, 2.86, 0.09]} />
          <meshStandardMaterial
            color={primaryHex}
            emissive={secondaryHex}
            emissiveIntensity={0.68}
            metalness={0.9}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[2.18, 2.72]} />
          <meshBasicMaterial map={hudTex} color="#ffffff" toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, -0.05]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[2.18, 2.72]} />
          <meshStandardMaterial
            color="#120A1E"
            emissive={secondaryHex}
            emissiveIntensity={0.28}
            metalness={0.85}
            roughness={0.26}
          />
        </mesh>
      </group>

      {/* Floating Sculpted Crystalline Core Centered Inside Reticle */}
      <mesh ref={coreMeshRef} position={[0, 1.62, 0.25]} castShadow>
        {variant === 'home' ? (
          <icosahedronGeometry args={[0.36, 0]} />
        ) : (
          <octahedronGeometry args={[0.4, 0]} />
        )}
        <meshStandardMaterial
          color={rimHex}
          emissive={primaryHex}
          emissiveIntensity={0.85}
          metalness={0.94}
          roughness={0.14}
        />
      </mesh>

      {/* Inner & Outer Gyroscopic Rings Orbiting Cleanly Inside Reticle Frame */}
      <mesh ref={innerRingRef} position={[0, 1.62, 0.25]} rotation={[1.2, 0.25, 0]}>
        <torusGeometry args={[0.56, 0.024, 14, 64]} />
        <meshStandardMaterial
          color={primaryHex}
          emissive={primaryHex}
          emissiveIntensity={1.6}
          metalness={0.88}
          roughness={0.18}
        />
      </mesh>
      <mesh ref={outerRingRef} position={[0, 1.62, 0.25]} rotation={[0.45, -0.35, 0.2]}>
        <torusGeometry args={[0.74, 0.02, 14, 64]} />
        <meshStandardMaterial
          color={rimHex}
          emissive={rimHex}
          emissiveIntensity={1.45}
          metalness={0.92}
          roughness={0.16}
        />
      </mesh>

      {/* Orbiting Data Cube Nodes */}
      <group ref={nodesRef} position={[0, 1.62, 0.25]}>
        {[0, 1, 2, 3].map((idx) => {
          const ang = (idx / 4) * Math.PI * 2;
          return (
            <mesh
              key={idx}
              position={[Math.cos(ang) * 0.74, Math.sin(ang * 2) * 0.14, Math.sin(ang) * 0.74]}
              rotation={[0.4, ang, 0.2]}
            >
              <boxGeometry args={[0.1, 0.1, 0.1]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? primaryHex : rimHex}
                emissive={idx % 2 === 0 ? primaryHex : rimHex}
                emissiveIntensity={1.7}
                metalness={0.85}
                roughness={0.2}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}
