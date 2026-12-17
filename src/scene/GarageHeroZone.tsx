import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createCitySkylineTexture,
  createCodeMonitorTexture,
  type ThemeMode,
} from '../utils/webglSupport';
import { shouldShowBackgroundPortrait } from '../utils/cameraPath';
import type { PhotoThemeId } from '../utils/photoThemes';
import { ThemedPhotoStage } from './ThemedPhotoStage';

interface GarageHeroZoneProps {
  reducedMotion: boolean;
  isSoftwareGl: boolean;
  theme: ThemeMode;
  homePhotoTheme: PhotoThemeId;
}

export function GarageHeroZone({
  reducedMotion,
  isSoftwareGl,
  theme,
  homePhotoTheme,
}: GarageHeroZoneProps) {
  const { size } = useThree();
  const showBackgroundPortrait = shouldShowBackgroundPortrait(size.width);
  const particlesRef = useRef<THREE.Points>(null);
  const goldRingMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const magentaRingMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const turntableOrbitRef = useRef<THREE.Group>(null);
  const workstationRef = useRef<THREE.Group>(null);

  const { leftMonitorTex, rightMonitorTex, particlePositions } = useMemo(() => {
    const count = isSoftwareGl ? 100 : 220;
    const pts = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pts[i * 3] = (Math.random() - 0.5) * 18;
      pts[i * 3 + 1] = 0.4 + Math.random() * 6.0;
      pts[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }

    return {
      leftMonitorTex: createCodeMonitorTexture('left'),
      rightMonitorTex: createCodeMonitorTexture('right'),
      particlePositions: pts,
    };
  }, [isSoftwareGl]);

  const skylineTex = useMemo(() => createCitySkylineTexture(theme), [theme]);

  useEffect(() => {
    return () => {
      skylineTex.dispose();
    };
  }, [skylineTex]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = state.clock.elapsedTime;

    if (!reducedMotion) {
      if (particlesRef.current) {
        particlesRef.current.rotation.y += dt * 0.035;
      }
      if (goldRingMatRef.current) {
        goldRingMatRef.current.emissiveIntensity = 1.55 + Math.sin(t * 1.8) * 0.3;
      }
      if (magentaRingMatRef.current) {
        magentaRingMatRef.current.emissiveIntensity = 1.4 + Math.cos(t * 2.1) * 0.35;
      }
      if (workstationRef.current) {
        workstationRef.current.position.y = Math.sin(t * 1.45) * 0.095;
      }
      if (turntableOrbitRef.current) {
        turntableOrbitRef.current.rotation.y += dt * 0.45;
      }
    }
  });

  const isLight = theme === 'light';

  return (
    <group position={[0.45, 0, 0]}>
      {/* Flanking Golden-Hour City Skyline Glass Bays leaving center Portal Door clear */}
      {[
        { pos: [-7.2, 3.05, -5.0] as [number, number, number], rotY: 0.55 },
        { pos: [7.2, 3.05, -5.0] as [number, number, number], rotY: -0.55 },
      ].map((win, idx) => (
        <group key={idx} position={win.pos} rotation={[0, win.rotY, 0]}>
          <mesh>
            <planeGeometry args={[5.4, 5.4]} />
            <meshBasicMaterial map={skylineTex} />
          </mesh>
          <mesh position={[0, 2.75, 0.08]}>
            <boxGeometry args={[5.6, 0.18, 0.2]} />
            <meshStandardMaterial color="#D9A441" emissive="#D9A441" emissiveIntensity={0.45} metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Showroom Turntable Platform with Concentric Gold & Magenta Rings */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <cylinderGeometry args={[2.85, 3.05, 0.08, 64]} />
        <meshStandardMaterial
          color={isLight ? '#2B223C' : '#09070F'}
          metalness={0.8}
          roughness={0.22}
          envMapIntensity={0.4}
        />
      </mesh>
      <mesh position={[0, 0.075, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.7, 2.84, 72]} />
        <meshStandardMaterial ref={goldRingMatRef} color="#D9A441" emissive="#D9A441" emissiveIntensity={1.6} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.077, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.22, 2.3, 72]} />
        <meshStandardMaterial ref={magentaRingMatRef} color="#FF32C8" emissive="#FF32C8" emissiveIntensity={1.45} roughness={0.2} />
      </mesh>

      {/* Smoothly Rotating 360 Turntable Beacon Markers */}
      <group ref={turntableOrbitRef} position={[0, 0.09, 0]}>
        {[0, 1, 2, 3].map((idx) => {
          const ang = (idx / 4) * Math.PI * 2;
          return (
            <mesh key={idx} position={[Math.cos(ang) * 2.52, 0, Math.sin(ang) * 2.52]}>
              <boxGeometry args={[0.16, 0.03, 0.16]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? '#FF32C8' : '#D9A441'}
                emissive={idx % 2 === 0 ? '#FF32C8' : '#D9A441'}
                emissiveIntensity={1.8}
              />
            </mesh>
          );
        })}
      </group>

      {/* ========= DHINESH JAYAVEL THEMED 3D PORTRAIT STAGE (DESKTOP HOME ONLY) ========= */}
      {showBackgroundPortrait && (
        <group position={[0.1, 0.08, 0.05]}>
          <ThemedPhotoStage
            themeId={homePhotoTheme}
            height={3.05}
            isLight={isLight}
            reducedMotion={reducedMotion}
            orbitSpin
            showHaloRing={false}
          />
        </group>
      )}

      {/* ========= DEVELOPER WORKSTATION (Dual-Monitor Code Rig) ========= */}
      <group ref={workstationRef} position={[3.95, 0, -2.55]} rotation={[0, -0.62, 0]}>
        <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.25, 0.06, 1.0]} />
          <meshStandardMaterial color={isLight ? '#3B2F52' : '#17131D'} metalness={0.55} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.78, 0.51]}>
          <boxGeometry args={[2.27, 0.025, 0.02]} />
          <meshStandardMaterial color="#D9A441" metalness={0.9} roughness={0.2} />
        </mesh>
        {[-0.98, 0.98].map((lx, i) => (
          <mesh key={i} position={[lx, 0.39, 0]}>
            <boxGeometry args={[0.07, 0.76, 0.82]} />
            <meshStandardMaterial color="#0E0B14" metalness={0.8} roughness={0.3} />
          </mesh>
        ))}
        <group position={[-0.46, 1.18, -0.22]} rotation={[0, 0.16, 0]}>
          <mesh>
            <boxGeometry args={[0.92, 0.56, 0.04]} />
            <meshStandardMaterial color="#0A090F" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0, 0.022]}>
            <planeGeometry args={[0.86, 0.5]} />
            <meshBasicMaterial map={leftMonitorTex} />
          </mesh>
        </group>
        <group position={[0.46, 1.18, -0.22]} rotation={[0, -0.16, 0]}>
          <mesh>
            <boxGeometry args={[0.92, 0.56, 0.04]} />
            <meshStandardMaterial color="#0A090F" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0, 0.022]}>
            <planeGeometry args={[0.86, 0.5]} />
            <meshBasicMaterial map={rightMonitorTex} />
          </mesh>
        </group>
        <mesh position={[0, 0.825, 0.16]}>
          <boxGeometry args={[0.6, 0.025, 0.22]} />
          <meshStandardMaterial color="#20192A" emissive="#FF32C8" emissiveIntensity={0.5} roughness={0.4} />
        </mesh>
      </group>

      {/* Architectural Potted Planters flanking Garage Stage (Matching Collage) */}
      {[
        [-4.55, -3.7],
        [4.85, -4.1],
      ].map(([px, pz], i) => (
        <group key={i} position={[px, 0, pz]}>
          <mesh position={[0, 0.34, 0]}>
            <cylinderGeometry args={[0.38, 0.28, 0.68, 16]} />
            <meshStandardMaterial color={isLight ? '#4B3E64' : '#1E1729'} metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.69, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.32, 0.39, 20]} />
            <meshStandardMaterial color="#D9A441" emissive="#D9A441" emissiveIntensity={0.8} />
          </mesh>
          {[0, 1.1, 2.2, 3.3, 4.4].map((ang, f) => (
            <mesh
              key={f}
              position={[Math.cos(ang) * 0.14, 1.05, Math.sin(ang) * 0.14]}
              rotation={[Math.sin(ang) * 0.45, ang, Math.cos(ang) * 0.45]}
            >
              <coneGeometry args={[0.16, 0.85, 6]} />
              <meshStandardMaterial color="#1E4B32" roughness={0.65} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Overhead Garage Light Gantry */}
      <group position={[0, 4.9, 0]}>
        {[-2.4, 0, 2.4].map((lz, i) => (
          <mesh key={i} position={[0, 0, lz]}>
            <boxGeometry args={[9.2, 0.08, 0.14]} />
            <meshStandardMaterial
              color={i === 1 ? '#FF32C8' : '#7B3FE4'}
              emissive={i === 1 ? '#FF32C8' : '#4F1F88'}
              emissiveIntensity={i === 1 ? 1.8 : 1.3}
            />
          </mesh>
        ))}
      </group>

      {/* Structural Pillars */}
      {[
        [-6.6, -4.6],
        [6.6, -4.6],
      ].map(([px, pz], idx) => (
        <group key={idx} position={[px, 0, pz]}>
          <mesh position={[0, 3.2, 0]}>
            <boxGeometry args={[0.42, 6.4, 0.42]} />
            <meshStandardMaterial color={isLight ? '#3B2F52' : '#14101C'} metalness={0.75} roughness={0.35} />
          </mesh>
          <mesh position={[px < 0 ? 0.22 : -0.22, 2.6, 0]}>
            <boxGeometry args={[0.04, 4.6, 0.08]} />
            <meshStandardMaterial
              color={idx === 0 ? '#FF32C8' : '#D9A441'}
              emissive={idx === 0 ? '#FF32C8' : '#D9A441'}
              emissiveIntensity={1.3}
            />
          </mesh>
        </group>
      ))}

      {/* Floating Atmospheric Particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particlePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={isLight ? '#7E22CE' : '#FF32C8'}
          size={0.055}
          transparent
          opacity={isLight ? 0.4 : 0.58}
          sizeAttenuation
        />
      </points>
    </group>
  );
}
