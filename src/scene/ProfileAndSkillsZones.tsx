import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SKILLS, type SkillItem } from '../data/portfolioData';
import {
  filterSkillsByCategory,
  ZONE_Z_POSITIONS,
  type SkillCategoryFilter,
} from '../utils/cameraPath';
import { createSkillBadgeTexture, type ThemeMode } from '../utils/webglSupport';
import { HolographicCoreStage } from './HolographicCoreStage';

interface ProfileAndSkillsZonesProps {
  reducedMotion: boolean;
  theme: ThemeMode;
  skillFilter: SkillCategoryFilter;
  selectedSkillId: string | null;
  onSelectSkill: (skill: SkillItem) => void;
}

const ACCENT_HEX: Record<SkillItem['accent'], string> = {
  magenta: '#FF32C8',
  gold: '#D9A441',
  purple: '#9E5CFF',
};

export function ProfileAndSkillsZones({
  reducedMotion,
  theme,
  skillFilter,
  selectedSkillId,
  onSelectSkill,
}: ProfileAndSkillsZonesProps) {
  const haloRingRef = useRef<THREE.Mesh>(null);
  const innerPlatformRef = useRef<THREE.Group>(null);
  const outerPlatformRef = useRef<THREE.Group>(null);
  const aboutTurntableSpinRef = useRef<THREE.Group>(null);
  const coreCrystalRef = useRef<THREE.Mesh>(null);

  const [hoveredSkillId, setHoveredSkillId] = useState<string | null>(null);

  // Build map of skill.id -> CanvasTexture once so switching filters never regenerates GPU textures
  const skillTextureMap = useMemo(() => {
    const map: Record<string, THREE.CanvasTexture> = {};
    SKILLS.forEach((s) => {
      map[s.id] = createSkillBadgeTexture(
        s.name,
        s.category,
        ACCENT_HEX[s.accent],
        s.proficiency,
      );
    });
    return map;
  }, []);

  useEffect(() => {
    return () => {
      Object.values(skillTextureMap).forEach((tex) => tex.dispose());
    };
  }, [skillTextureMap]);

  const filteredSkills = useMemo(
    () => filterSkillsByCategory(SKILLS, skillFilter),
    [skillFilter],
  );

  const innerSkills = useMemo(
    () => (filteredSkills.length <= 6 ? filteredSkills : filteredSkills.slice(0, 6)),
    [filteredSkills],
  );
  const outerSkills = useMemo(
    () => (filteredSkills.length <= 6 ? [] : filteredSkills.slice(6)),
    [filteredSkills],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    if (reducedMotion) return;

    const t = state.clock.elapsedTime;
    if (aboutTurntableSpinRef.current) {
      aboutTurntableSpinRef.current.rotation.y += dt * 0.48;
    }
    if (coreCrystalRef.current) {
      coreCrystalRef.current.rotation.y += dt * 0.55;
      coreCrystalRef.current.position.y = 1.4 + Math.sin(t * 1.4) * 0.12;
    }
    if (haloRingRef.current) {
      haloRingRef.current.rotation.z -= dt * 0.42;
      haloRingRef.current.position.y = 2.0 + Math.sin(t * 1.15) * 0.12;
    }
    if (innerPlatformRef.current) {
      innerPlatformRef.current.rotation.y += dt * 0.22;
      innerPlatformRef.current.position.y = 0.35 + Math.sin(t * 1.5) * 0.14;
    }
    if (outerPlatformRef.current) {
      outerPlatformRef.current.rotation.y -= dt * 0.14;
      outerPlatformRef.current.position.y = 0.3 + Math.cos(t * 1.3) * 0.14;
    }
  });

  const isLight = theme === 'light';

  return (
    <>
      {/* ========= ZONE 2: ABOUT — 3D PROFILE CHAMBER ========= */}
      <group position={[0.25, 0, ZONE_Z_POSITIONS.about]}>
        {/* Illuminated Gold & Magenta Chamber Turntable */}
        <mesh position={[0, 0.07, 0]} receiveShadow>
          <cylinderGeometry args={[2.55, 2.78, 0.14, 64]} />
          <meshStandardMaterial
            color={isLight ? '#2E2440' : '#120D1B'}
            metalness={0.84}
            roughness={0.22}
          />
        </mesh>
        <mesh position={[0, 0.145, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.38, 2.52, 64]} />
          <meshStandardMaterial
            color="#D9A441"
            emissive="#D9A441"
            emissiveIntensity={1.65}
          />
        </mesh>
        <mesh position={[0, 0.148, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.95, 2.04, 64]} />
          <meshStandardMaterial
            color="#FF32C8"
            emissive="#7E22CE"
            emissiveIntensity={1.4}
          />
        </mesh>

        {/* Smoothly Rotating 360 Turntable Stage Markers */}
        <group ref={aboutTurntableSpinRef} position={[0, 0.16, 0]}>
          {[0, 1, 2, 3].map((idx) => {
            const ang = (idx / 4) * Math.PI * 2;
            return (
              <mesh key={idx} position={[Math.cos(ang) * 2.22, 0, Math.sin(ang) * 2.22]}>
                <boxGeometry args={[0.16, 0.035, 0.16]} />
                <meshStandardMaterial
                  color={idx % 2 === 0 ? '#D9A441' : '#FF32C8'}
                  emissive={idx % 2 === 0 ? '#D9A441' : '#FF32C8'}
                  emissiveIntensity={1.8}
                />
              </mesh>
            );
          })}
        </group>

        {/* Centerpiece: 3D Identity Prism Core (Photo-Free) */}
        <group position={[0.05, 0.15, 0.08]}>
          <HolographicCoreStage
            variant="about"
            isLight={isLight}
            reducedMotion={reducedMotion}
          />
        </group>

        {/* Sculpted Obsidian Base Accents */}
        {[
          [-2.95, 0.2, 0.75],
          [2.9, 0.22, -0.55],
        ].map(([rx, ry, rz], i) => (
          <mesh key={i} position={[rx, ry, rz]} rotation={[0.3 * i, 0.5, 0.2]}>
            <dodecahedronGeometry args={[0.34, 0]} />
            <meshStandardMaterial
              color={isLight ? '#483963' : '#1B1426'}
              roughness={0.85}
              metalness={0.2}
            />
          </mesh>
        ))}
      </group>

      {/* ========= ZONE 3: SKILLS — 3D TECHNOLOGY UNIVERSE (Strictly Filtered by Category) ========= */}
      <group position={[0.25, 0, ZONE_Z_POSITIONS.skills]}>
        <mesh position={[0, 0.12, 0]} receiveShadow>
          <cylinderGeometry args={[6.4, 6.85, 0.24, 64]} />
          <meshStandardMaterial
            color={isLight ? '#2C233D' : '#120E1A'}
            metalness={0.85}
            roughness={0.24}
          />
        </mesh>
        <mesh position={[0, 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[6.15, 6.32, 64]} />
          <meshStandardMaterial color="#FF32C8" emissive="#FF32C8" emissiveIntensity={1.4} />
        </mesh>
        <mesh position={[0, 0.26, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[4.45, 4.58, 64]} />
          <meshStandardMaterial color="#D9A441" emissive="#D9A441" emissiveIntensity={1.25} />
        </mesh>

        {/* Sweeping Orbital Magenta Ring Around Skills Universe */}
        <mesh ref={haloRingRef} position={[0, 2.0, 0]} rotation={[1.45, 0.18, 0]}>
          <torusGeometry args={[6.65, 0.032, 14, 84]} />
          <meshStandardMaterial color="#FF32C8" emissive="#FF32C8" emissiveIntensity={1.65} />
        </mesh>

        {/* Sculpted Rock Accents at Rim */}
        {[
          [-5.6, 0.35, 3.2],
          [5.4, 0.35, 3.1],
        ].map(([rx, ry, rz], i) => (
          <mesh key={i} position={[rx, ry, rz]} rotation={[0.4, 0.8 * i, 0.2]}>
            <dodecahedronGeometry args={[0.72, 0]} />
            <meshStandardMaterial
              color={isLight ? '#453760' : '#1B1426'}
              roughness={0.88}
              metalness={0.18}
            />
          </mesh>
        ))}

        {/* Central Octahedral Core */}
        <mesh ref={coreCrystalRef} position={[0, 1.4, 0]}>
          <octahedronGeometry args={[0.68, 0]} />
          <meshStandardMaterial
            color="#D9A441"
            metalness={0.95}
            roughness={0.14}
            emissive="#7E22CE"
            emissiveIntensity={0.65}
          />
        </mesh>

        {/* Inner Tier: Shows Filtered Skills (or first 6 when showing All) */}
        <group ref={innerPlatformRef} position={[0, 0.35, 0]}>
          {innerSkills.map((skill, idx) => {
            const angle = (idx / Math.max(1, innerSkills.length)) * Math.PI * 2;
            const r = innerSkills.length <= 3 ? 2.65 : 3.25;
            const x = Math.sin(angle) * r;
            const z = Math.cos(angle) * r;
            const active = selectedSkillId === skill.id || hoveredSkillId === skill.id;
            return (
              <group
                key={skill.id}
                position={[x, active ? 1.55 : 1.25, z]}
                rotation={[0, angle, 0]}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectSkill(skill);
                }}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  setHoveredSkillId(skill.id);
                  document.body.style.cursor = 'pointer';
                }}
                onPointerOut={() => {
                  setHoveredSkillId((prev) => (prev === skill.id ? null : prev));
                  document.body.style.cursor = 'auto';
                }}
              >
                <mesh castShadow>
                  <boxGeometry args={[1.5, 1.1, 0.08]} />
                  <meshStandardMaterial
                    color={active ? ACCENT_HEX[skill.accent] : '#3A2858'}
                    emissive={active ? ACCENT_HEX[skill.accent] : '#221438'}
                    emissiveIntensity={active ? 0.85 : 0.25}
                    metalness={0.88}
                    roughness={0.2}
                  />
                </mesh>
                <mesh position={[0, 0, 0.045]}>
                  <planeGeometry args={[1.38, 0.98]} />
                  <meshBasicMaterial map={skillTextureMap[skill.id]} />
                </mesh>
                <mesh position={[0, 0, -0.045]} rotation={[0, Math.PI, 0]}>
                  <planeGeometry args={[1.38, 0.98]} />
                  <meshBasicMaterial map={skillTextureMap[skill.id]} />
                </mesh>
              </group>
            );
          })}
        </group>

        {/* Outer Tier: Remaining Skills when > 6 match */}
        {outerSkills.length > 0 && (
          <group ref={outerPlatformRef} position={[0, 0.3, 0]}>
            {outerSkills.map((skill, i) => {
              const angle = (i / outerSkills.length) * Math.PI * 2;
              const r = 5.45;
              const x = Math.sin(angle) * r;
              const z = Math.cos(angle) * r;
              const active = selectedSkillId === skill.id || hoveredSkillId === skill.id;
              return (
                <group
                  key={skill.id}
                  position={[x, active ? 2.45 : 2.15, z]}
                  rotation={[0, angle, 0]}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectSkill(skill);
                  }}
                  onPointerOver={(e) => {
                    e.stopPropagation();
                    setHoveredSkillId(skill.id);
                    document.body.style.cursor = 'pointer';
                  }}
                  onPointerOut={() => {
                    setHoveredSkillId((prev) => (prev === skill.id ? null : prev));
                    document.body.style.cursor = 'auto';
                  }}
                >
                  <mesh castShadow>
                    <boxGeometry args={[1.38, 1.0, 0.08]} />
                    <meshStandardMaterial
                      color={active ? ACCENT_HEX[skill.accent] : '#2D2044'}
                      emissive={active ? ACCENT_HEX[skill.accent] : '#1A112A'}
                      emissiveIntensity={active ? 0.8 : 0.2}
                      metalness={0.86}
                      roughness={0.22}
                    />
                  </mesh>
                  <mesh position={[0, 0, 0.045]}>
                    <planeGeometry args={[1.26, 0.9]} />
                    <meshBasicMaterial map={skillTextureMap[skill.id]} />
                  </mesh>
                  <mesh position={[0, 0, -0.045]} rotation={[0, Math.PI, 0]}>
                    <planeGeometry args={[1.26, 0.9]} />
                    <meshBasicMaterial map={skillTextureMap[skill.id]} />
                  </mesh>
                </group>
              );
            })}
          </group>
        )}
      </group>
    </>
  );
}
