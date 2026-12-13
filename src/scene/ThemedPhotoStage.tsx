import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PROFILE } from '../data/portfolioData';
import { loadKeyedDarkPortraitTexture, type KeyedStudioAsset } from '../utils/imageMatte';
import { getPhotoThemeConfig, type PhotoThemeConfig, type PhotoThemeId } from '../utils/photoThemes';

interface ThemedPhotoStageProps {
  themeId: PhotoThemeId;
  height?: number;
  isLight?: boolean;
  reducedMotion?: boolean;
  orbitSpin?: boolean;
  showHaloRing?: boolean;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);

  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 118);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.52, 'rgba(0, 0, 0, 0.34)');
  grad.addColorStop(0.88, 'rgba(0, 0, 0, 0.08)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createThemedAuraTexture(
  cfg: PhotoThemeConfig,
  isLight: boolean,
): THREE.CanvasTexture {
  const w = 512;
  const h = 768;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createRadialGradient(w * 0.5, h * 0.44, 24, w * 0.5, h * 0.48, 420);
  grad.addColorStop(0, cfg.bgInnerHex);
  grad.addColorStop(0.65, cfg.bgOuterHex);
  grad.addColorStop(1, isLight ? '#181029' : '#06040A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle holographic cyber grid lines
  ctx.strokeStyle = `${cfg.primaryHex}26`;
  ctx.lineWidth = 1;
  for (let y = 36; y < h; y += 36) {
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

  // Glowing concentric theme halo ring behind subject
  ctx.strokeStyle = cfg.primaryHex;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.34, 152, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = cfg.rimHex;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.34, 174, 0.25, Math.PI * 1.75);
  ctx.stroke();

  // Outer sleek tech frame border + corner brackets
  ctx.strokeStyle = cfg.primaryHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, w - 28, h - 28);

  ctx.strokeStyle = cfg.rimHex;
  ctx.lineWidth = 10;
  const b = 46;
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

  // Single unoccluded top header above portrait head
  ctx.textAlign = 'center';
  ctx.fillStyle = `${cfg.secondaryHex}B0`;
  ctx.fillRect(28, 22, w - 56, 30);
  ctx.font = 'bold 14px monospace';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(`DHINESH JAYAVEL · ${cfg.accentText}`, w * 0.5, 42);
  ctx.textAlign = 'left';

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const _worldPos = new THREE.Vector3();

/**
 * Displays Dhinesh Jayavel's black-matte-keyed full-body portrait in the Home
 * section with selectable holographic themes and subtle floating motion.
 */
export function ThemedPhotoStage({
  themeId,
  height = 3.15,
  isLight = false,
  reducedMotion = false,
  orbitSpin = true,
  showHaloRing = true,
}: ThemedPhotoStageProps) {
  const { gl, invalidate } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const backdropRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const [asset, setAsset] = useState<KeyedStudioAsset | null>(null);

  const themeCfg = useMemo(() => getPhotoThemeConfig(themeId), [themeId]);
  const shadowTex = useMemo(() => createContactShadowTexture(), []);
  const auraTex = useMemo(
    () => createThemedAuraTexture(themeCfg, isLight),
    [themeCfg, isLight],
  );

  useEffect(() => {
    return () => {
      shadowTex.dispose();
    };
  }, [shadowTex]);

  useEffect(() => {
    invalidate();
    return () => {
      auraTex.dispose();
    };
  }, [auraTex, invalidate]);

  useEffect(() => {
    let active = true;
    const maxAniso = Math.min(gl.capabilities.getMaxAnisotropy(), 8);
    loadKeyedDarkPortraitTexture(PROFILE.photoUrl, maxAniso)
      .then((res) => {
        if (!active) return;
        setAsset(res);
        invalidate();
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [gl, invalidate]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = state.clock.elapsedTime;
    const grp = groupRef.current;
    if (grp) {
      const dx = state.camera.position.x - grp.getWorldPosition(_worldPos).x;
      const dz = state.camera.position.z - _worldPos.z;
      const yawToCam = Math.atan2(dx, Math.max(1.5, dz)) * 0.45;
      const swayYaw =
        !reducedMotion && orbitSpin ? Math.sin(t * 0.8) * 0.14 : 0;
      grp.rotation.y = yawToCam + swayYaw;
      if (!reducedMotion) {
        grp.position.y = Math.sin(t * 1.45) * 0.085;
      }
    }
    if (haloRef.current && !reducedMotion) {
      haloRef.current.rotation.z += dt * 0.55;
      haloRef.current.rotation.y = Math.sin(t * 0.9) * 0.25;
    }
    if (backdropRef.current && !reducedMotion) {
      backdropRef.current.position.y = height * 0.5 + 0.05 + Math.cos(t * 1.25) * 0.04;
    }
  });

  const portraitWidth = asset ? height * asset.aspectRatio : height * 0.58;
  const frameWidth = Math.max(portraitWidth + 0.52, 2.05);
  const frameHeight = height + 0.28;

  return (
    <group ref={groupRef}>
      {/* Contact Shadow Grounding */}
      <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[frameWidth * 1.15, 1.9]} />
        <meshBasicMaterial
          map={shadowTex}
          transparent
          depthWrite={false}
          opacity={isLight ? 0.55 : 0.85}
        />
      </mesh>

      {/* Themed Holographic Backdrop Frame */}
      <group ref={backdropRef} position={[0, height * 0.5 + 0.05, -0.14]}>
        <mesh castShadow>
          <boxGeometry args={[frameWidth + 0.14, frameHeight + 0.14, 0.09]} />
          <meshStandardMaterial
            color={themeCfg.primaryHex}
            emissive={themeCfg.secondaryHex}
            emissiveIntensity={0.75}
            metalness={0.92}
            roughness={0.18}
          />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[frameWidth, frameHeight]} />
          <meshBasicMaterial map={auraTex} color="#ffffff" toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, -0.05]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[frameWidth, frameHeight]} />
          <meshStandardMaterial
            color={themeCfg.bgOuterHex}
            emissive={themeCfg.secondaryHex}
            emissiveIntensity={0.25}
            metalness={0.85}
            roughness={0.25}
          />
        </mesh>
      </group>

      {/* Keyed Full-Body Portrait Floating Cleanly Ahead of Themed Aura */}
      {asset && (
        <mesh position={[0, height * 0.5, 0.12]}>
          <planeGeometry args={[portraitWidth, height]} />
          <meshBasicMaterial
            map={asset.texture}
            transparent
            alphaTest={0.08}
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Orbiting Metallic Theme Halo Ring */}
      {showHaloRing && (
        <mesh
          ref={haloRef}
          position={[0, height * 0.52, 0]}
          rotation={[1.25, 0.22, 0]}
        >
          <torusGeometry args={[frameWidth * 0.72, 0.03, 14, 64]} />
          <meshStandardMaterial
            color={themeCfg.rimHex}
            emissive={themeCfg.primaryHex}
            emissiveIntensity={1.65}
            metalness={0.9}
            roughness={0.16}
          />
        </mesh>
      )}
    </group>
  );
}
