import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { CertificateItem } from '../data/portfolioData';
import {
  computeCarouselLayout,
  getFrontCertificateIndex,
  shortestAngleDiff,
  ZONE_Z_POSITIONS,
} from '../utils/cameraPath';
import type { ThemeMode } from '../utils/webglSupport';

interface CertificatesGallery3DProps {
  certificates: CertificateItem[];
  reducedMotion: boolean;
  theme: ThemeMode;
  targetCertIndex: number;
  isModalOpen: boolean;
  isActiveSection: boolean;
  autoSpin: boolean;
  spinPulse: number;
  onActiveFrontChange: (index: number) => void;
  onSelectCertificate: (index: number) => void;
  onManualInteraction?: () => void;
}

function createCertificateFallbackTexture(cert: CertificateItem): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 368;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#140F1D';
  ctx.fillRect(0, 0, 512, 368);

  ctx.strokeStyle = '#D9A441';
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, 484, 340);

  ctx.font = '600 16px monospace';
  ctx.fillStyle = '#D9A441';
  ctx.fillText(`${cert.category.toUpperCase()} · ${cert.date}`, 36, 68);

  ctx.font = 'bold 28px sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(cert.title, 36, 152, 440);

  ctx.font = '500 20px sans-serif';
  ctx.fillStyle = '#FF32C8';
  ctx.fillText(cert.provider, 36, 206, 440);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function CertificatesGallery3D({
  certificates,
  reducedMotion,
  theme,
  targetCertIndex,
  isModalOpen,
  isActiveSection,
  autoSpin,
  spinPulse,
  onActiveFrontChange,
  onSelectCertificate,
  onManualInteraction,
}: CertificatesGallery3DProps) {
  const { invalidate, gl } = useThree();
  const carouselRef = useRef<THREE.Group>(null);
  const beaconRef = useRef<THREE.Mesh>(null);
  const frameRefs = useRef<(THREE.Group | null)[]>([]);
  const [loadedTextures, setLoadedTextures] = useState<Record<string, THREE.Texture>>({});
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const rotationYRef = useRef(0);
  const velocityRef = useRef(0);
  const autoSpinSpeedRef = useRef(0);
  const manualTargetAngleRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragMovedRef = useRef(false);
  const lastReportedFrontRef = useRef(0);
  const lastTargetIndexPropRef = useRef(targetCertIndex);
  const lastSpinPulseRef = useRef(spinPulse);
  const textureCacheRef = useRef<Map<string, THREE.Texture>>(new Map());
  const certsKey = useMemo(
    () => certificates.map((c) => c.id).join('|'),
    [certificates],
  );
  const lastCertsKeyRef = useRef(certsKey);

  const layout = useMemo(
    () => computeCarouselLayout(certificates.length),
    [certificates.length],
  );

  const fallbackTextures = useMemo(
    () => certificates.map((c) => createCertificateFallbackTexture(c)),
    [certificates],
  );

  useEffect(() => {
    return () => {
      fallbackTextures.forEach((t) => t.dispose());
    };
  }, [fallbackTextures]);

  useEffect(() => {
    const cache = textureCacheRef.current;
    return () => {
      cache.forEach((t) => t.dispose());
      cache.clear();
    };
  }, []);

  useEffect(() => {
    if (lastCertsKeyRef.current !== certsKey) {
      lastCertsKeyRef.current = certsKey;
      rotationYRef.current = 0;
      manualTargetAngleRef.current = null;
      velocityRef.current = 0;
      lastTargetIndexPropRef.current = 0;
      lastReportedFrontRef.current = 0;
      invalidate();
    }
  }, [certsKey, invalidate]);

  useEffect(() => {
    let mounted = true;
    const loader = new THREE.TextureLoader();
    const maxAniso = Math.min(gl.capabilities.getMaxAnisotropy(), 8);

    certificates.forEach((cert) => {
      const existing = textureCacheRef.current.get(cert.id);
      if (existing) {
        setLoadedTextures((prev) => (prev[cert.id] ? prev : { ...prev, [cert.id]: existing }));
        return;
      }
      loader.load(
        cert.imageUrl,
        (tex) => {
          if (!mounted) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = maxAniso;
          tex.needsUpdate = true;
          textureCacheRef.current.set(cert.id, tex);
          setLoadedTextures((prev) => ({ ...prev, [cert.id]: tex }));
          invalidate();
        },
        undefined,
        () => {},
      );
    });

    return () => {
      mounted = false;
    };
  }, [certificates, gl, invalidate]);

  useEffect(() => {
    if (lastTargetIndexPropRef.current !== targetCertIndex) {
      lastTargetIndexPropRef.current = targetCertIndex;
      velocityRef.current = 0;
      const desired = -targetCertIndex * layout.stepAngle;
      const diff = shortestAngleDiff(desired, rotationYRef.current);
      manualTargetAngleRef.current = rotationYRef.current + diff;
      invalidate();
    }
  }, [targetCertIndex, layout.stepAngle, invalidate]);

  // Trigger a full smooth 360-degree spin impulse when user clicks "Spin 360°"
  useEffect(() => {
    if (lastSpinPulseRef.current !== spinPulse) {
      lastSpinPulseRef.current = spinPulse;
      manualTargetAngleRef.current = null;
      velocityRef.current = 3.8;
      invalidate();
    }
  }, [spinPulse, invalidate]);

  // Window-level pointer listeners so 360-degree drag stays fluid even if pointer exits mesh bounds
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - dragStartXRef.current;
      if (Math.abs(dx) > 4 && !dragMovedRef.current) {
        dragMovedRef.current = true;
        onManualInteraction?.();
      }
      dragStartXRef.current = e.clientX;
      const deltaAngle = dx * 0.0085;
      rotationYRef.current += deltaAngle;
      velocityRef.current = deltaAngle * 18;
      invalidate();
    };

    const onPointerUp = () => {
      if (isDraggingRef.current) {
        isDraggingRef.current = false;
        document.body.style.cursor = 'auto';
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [invalidate, onManualInteraction]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.5);
    const carousel = carouselRef.current;
    if (!carousel) return;

    if (beaconRef.current && !reducedMotion) {
      beaconRef.current.rotation.y += dt * 0.9;
      beaconRef.current.position.y = 2.85 + Math.sin(state.clock.elapsedTime * 1.8) * 0.1;
    }

    if (!isDraggingRef.current) {
      if (manualTargetAngleRef.current !== null) {
        autoSpinSpeedRef.current = THREE.MathUtils.damp(autoSpinSpeedRef.current, 0, 7, dt);
        rotationYRef.current = THREE.MathUtils.damp(
          rotationYRef.current,
          manualTargetAngleRef.current,
          6.2,
          Math.min(dt, 0.12),
        );
        if (Math.abs(rotationYRef.current - manualTargetAngleRef.current) < 0.004) {
          rotationYRef.current = manualTargetAngleRef.current;
          manualTargetAngleRef.current = null;
        }
      } else if (Math.abs(velocityRef.current) > 0.015) {
        autoSpinSpeedRef.current = THREE.MathUtils.damp(autoSpinSpeedRef.current, 0, 5, dt);
        rotationYRef.current += velocityRef.current * Math.min(dt, 0.12);
        velocityRef.current = THREE.MathUtils.damp(velocityRef.current, 0, 2.2, Math.min(dt, 0.12));
      } else {
        const targetSpin =
          autoSpin && !reducedMotion && !isModalOpen
            ? isActiveSection
              ? -0.58
              : -0.28
            : 0;
        autoSpinSpeedRef.current = THREE.MathUtils.damp(
          autoSpinSpeedRef.current,
          targetSpin,
          3.8,
          Math.min(dt, 0.12),
        );
        rotationYRef.current += dt * autoSpinSpeedRef.current;
      }
    }

    carousel.rotation.y = rotationYRef.current;

    const frontIdx = getFrontCertificateIndex(rotationYRef.current, certificates.length);
    if (frontIdx !== lastReportedFrontRef.current) {
      lastReportedFrontRef.current = frontIdx;
      onActiveFrontChange(frontIdx);
    }

    certificates.forEach((_c, idx) => {
      const grp = frameRefs.current[idx];
      if (!grp) return;
      const worldAngle = Math.abs(
        shortestAngleDiff(rotationYRef.current + idx * layout.stepAngle, 0),
      );
      const closeness = Math.max(0, 1 - worldAngle / (Math.PI * 0.55));
      const hoverBoost = hoveredIdx === idx ? 0.09 : 0;
      const targetScale = 0.84 + closeness * 0.34 + hoverBoost;
      const nextScale = THREE.MathUtils.damp(grp.scale.x, targetScale, 8, dt);
      grp.scale.setScalar(nextScale);
      if (!reducedMotion) {
        grp.position.y = Math.sin(state.clock.elapsedTime * 1.55 + idx * 0.85) * 0.14;
      }
    });
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    isDraggingRef.current = true;
    dragMovedRef.current = false;
    dragStartXRef.current = e.clientX;
    manualTargetAngleRef.current = null;
    velocityRef.current = 0;
    document.body.style.cursor = 'grabbing';
  };

  const isLight = theme === 'light';

  return (
    <group
      position={[0, 0, ZONE_Z_POSITIONS.certificates]}
      onPointerDown={handlePointerDown}
      onPointerOver={() => {
        if (!isDraggingRef.current) document.body.style.cursor = 'grab';
      }}
      onPointerOut={() => {
        if (!isDraggingRef.current) document.body.style.cursor = 'auto';
      }}
    >
      {/* Full-volume invisible drag cylinder so user can spin gallery from anywhere on the 3D stage */}
      <mesh position={[0, 2.15, 0]}>
        <cylinderGeometry args={[layout.radius + 1.8, layout.radius + 1.8, 4.4, 36, 1, true]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Circular Gallery Rotunda Base */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <cylinderGeometry args={[layout.radius + 1.8, layout.radius + 2.2, 0.08, 72]} />
        <meshStandardMaterial
          color={isLight ? '#2C223E' : '#0C0914'}
          metalness={0.78}
          roughness={0.25}
          envMapIntensity={0.45}
        />
      </mesh>
      <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[layout.radius - 0.15, layout.radius + 0.05, 72]} />
        <meshStandardMaterial color="#D9A441" emissive="#D9A441" emissiveIntensity={1.35} />
      </mesh>
      <mesh position={[0, 0.082, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[layout.radius + 1.4, layout.radius + 1.54, 72]} />
        <meshStandardMaterial color="#FF32C8" emissive="#FF32C8" emissiveIntensity={1.1} />
      </mesh>

      {/* Central Architectural Beacon */}
      <mesh position={[0, 1.35, 0]}>
        <cylinderGeometry args={[0.32, 0.55, 2.6, 24]} />
        <meshStandardMaterial color={isLight ? '#382B52' : '#1D152B'} metalness={0.9} roughness={0.22} />
      </mesh>
      <mesh ref={beaconRef} position={[0, 2.85, 0]}>
        <octahedronGeometry args={[0.45, 0]} />
        <meshStandardMaterial
          color="#FF32C8"
          emissive="#FF32C8"
          emissiveIntensity={1.4}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Rotating 360-Degree Circular Certificate Carousel with Gold Pedestals */}
      <group ref={carouselRef} position={[0, 2.15, 0]}>
        {certificates.map((cert, idx) => {
          const angle = idx * layout.stepAngle;
          const x = Math.sin(angle) * layout.radius;
          const z = Math.cos(angle) * layout.radius;
          const realTex = loadedTextures[cert.id];
          const displayTex = realTex || fallbackTextures[idx];
          const isHovered = hoveredIdx === idx;

          return (
            <group
              key={cert.id}
              ref={(el) => {
                frameRefs.current[idx] = el;
              }}
              position={[x, 0, z]}
              rotation={[0, angle, 0]}
              onClick={(e) => {
                e.stopPropagation();
                if (!dragMovedRef.current) {
                  onSelectCertificate(idx);
                }
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredIdx(idx);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoveredIdx((prev) => (prev === idx ? null : prev));
                document.body.style.cursor = 'auto';
              }}
            >
              {/* Individual Lit Gold Gallery Pedestal under each Frame (Matching Panel 6) */}
              <mesh position={[0, -1.55, 0]}>
                <cylinderGeometry args={[0.92, 1.12, 0.95, 28]} />
                <meshStandardMaterial color={isLight ? '#34274A' : '#191224'} metalness={0.85} roughness={0.24} />
              </mesh>
              <mesh position={[0, -1.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.84, 0.95, 32]} />
                <meshStandardMaterial color="#D9A441" emissive="#D9A441" emissiveIntensity={1.45} />
              </mesh>

              {/* Metallic Gold Frame Outer Housing */}
              <mesh castShadow>
                <boxGeometry args={[layout.cardWidth + 0.22, layout.cardHeight + 0.22, 0.12]} />
                <meshStandardMaterial
                  color={isHovered ? '#FF32C8' : '#D9A441'}
                  metalness={0.92}
                  roughness={0.2}
                  emissive={isHovered ? '#30104F' : '#180E04'}
                  emissiveIntensity={isHovered ? 0.8 : 0.25}
                />
              </mesh>
              {/* Obsidian Inner Matting */}
              <mesh position={[0, 0, 0.02]}>
                <boxGeometry args={[layout.cardWidth + 0.08, layout.cardHeight + 0.08, 0.1]} />
                <meshStandardMaterial color="#0D0A14" metalness={0.65} roughness={0.35} />
              </mesh>
              {/* Front Certificate Artwork */}
              <mesh position={[0, 0, 0.075]}>
                <planeGeometry args={[layout.cardWidth - 0.04, layout.cardHeight - 0.04]} />
                <meshBasicMaterial
                  key={realTex ? `${cert.id}-real` : `${cert.id}-fallback`}
                  map={displayTex}
                  color="#ffffff"
                />
              </mesh>
              {/* Back Metallic Plate */}
              <mesh position={[0, 0, -0.07]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[layout.cardWidth - 0.04, layout.cardHeight - 0.04]} />
                <meshStandardMaterial color="#181224" metalness={0.85} roughness={0.28} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}
