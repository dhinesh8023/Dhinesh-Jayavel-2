import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { EDUCATION_MILESTONES, PROJECTS } from '../data/portfolioData';
import { computeProjectPanelTransform, ZONE_Z_POSITIONS } from '../utils/cameraPath';
import {
  createEducationOrbTexture,
  createProjectPanelTexture,
  type ThemeMode,
} from '../utils/webglSupport';

interface ProjectsAndRoadZonesProps {
  reducedMotion: boolean;
  theme: ThemeMode;
  selectedProjectIndex: number | null;
  onSelectProject: (index: number) => void;
}

export function ProjectsAndRoadZones({
  reducedMotion,
  theme,
  selectedProjectIndex,
  onSelectProject,
}: ProjectsAndRoadZonesProps) {
  const { invalidate } = useThree();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const showroomGroupRef = useRef<THREE.Group>(null);
  const showroomYawRef = useRef(0);
  const showroomVelRef = useRef(0);
  const isDraggingShowroomRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragMovedRef = useRef(false);

  const panelRefs = useRef<(THREE.Group | null)[]>([]);
  const eduOrbRefs = useRef<(THREE.Group | null)[]>([]);
  const roadDashRefs = useRef<(THREE.Mesh | null)[]>([]);
  const capMonumentRef = useRef<THREE.Group>(null);

  const projectTextures = useMemo(() => {
    return PROJECTS.map((p) =>
      createProjectPanelTexture(p.number, p.title, p.subtitle, p.techStack, p.accentColor),
    );
  }, []);

  const eduOrbTextures = useMemo(() => {
    // Ordered front-to-back matching EDUCATION_MILESTONES
    return [
      createEducationOrbTexture('B.Tech IT', '(2024 – 2028)', 'CGPA: 7.5'),
      createEducationOrbTexture('12th HSC', '2023 – 2024', 'Score: 85%'),
      createEducationOrbTexture('10th SSLC', '2021 – 2022', 'Score: 90%'),
    ];
  }, []);

  useEffect(() => {
    return () => {
      projectTextures.forEach((t) => t.dispose());
      eduOrbTextures.forEach((t) => t.dispose());
    };
  }, [projectTextures, eduOrbTextures]);

  // Support window-level pointer tracking when dragging the 3D Project Showroom
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingShowroomRef.current) return;
      const dx = e.clientX - dragStartXRef.current;
      if (Math.abs(dx) > 4) {
        dragMovedRef.current = true;
      }
      dragStartXRef.current = e.clientX;
      const deltaYaw = dx * 0.0042;
      showroomYawRef.current = THREE.MathUtils.clamp(showroomYawRef.current + deltaYaw, -0.58, 0.58);
      showroomVelRef.current = deltaYaw * 16;
      invalidate();
    };

    const onPointerUp = () => {
      if (isDraggingShowroomRef.current) {
        isDraggingShowroomRef.current = false;
        document.body.style.cursor = 'auto';
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [invalidate]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = state.clock.elapsedTime;

    // Interactive Showroom rotation: re-center cleanly when inspecting a project, else apply drag inertia
    if (showroomGroupRef.current) {
      if (selectedProjectIndex !== null) {
        showroomYawRef.current = THREE.MathUtils.damp(showroomYawRef.current, 0, 7.5, dt);
        showroomVelRef.current = 0;
      } else if (!isDraggingShowroomRef.current) {
        if (Math.abs(showroomVelRef.current) > 0.001) {
          showroomYawRef.current = THREE.MathUtils.clamp(
            showroomYawRef.current + showroomVelRef.current * dt,
            -0.58,
            0.58,
          );
          showroomVelRef.current = THREE.MathUtils.damp(showroomVelRef.current, 0, 4.5, dt);
        }
      }
      showroomGroupRef.current.rotation.y = THREE.MathUtils.damp(
        showroomGroupRef.current.rotation.y,
        showroomYawRef.current,
        9,
        dt,
      );
    }

    if (reducedMotion) return;

    PROJECTS.forEach((_p, idx) => {
      const grp = panelRefs.current[idx];
      if (!grp) return;
      const base = computeProjectPanelTransform(idx, PROJECTS.length);
      const isFocused = selectedProjectIndex === idx || hoveredIndex === idx;
      const targetY =
        base.y + (isFocused ? 0.28 : Math.sin(t * 1.5 + idx) * 0.12);
      const targetScale = isFocused ? 1.09 : 1.0;

      grp.position.y = THREE.MathUtils.damp(grp.position.y, targetY, 6, dt);
      grp.scale.setScalar(THREE.MathUtils.damp(grp.scale.x, targetScale, 6, dt));
    });

    eduOrbRefs.current.forEach((orb, idx) => {
      if (!orb) return;
      orb.position.y = (idx === 0 ? 2.15 : 1.68) + Math.sin(t * 1.65 + idx) * 0.14;
      orb.rotation.y = Math.sin(t * 0.75 + idx) * 0.16;
    });

    // Animated traveling highway light dashes along Education road
    roadDashRefs.current.forEach((dash, idx) => {
      if (!dash) return;
      const travel = (t * 2.4 + idx * 1.55) % 12.4;
      dash.position.z = 3.0 - travel;
    });

    if (capMonumentRef.current) {
      capMonumentRef.current.rotation.y = t * 0.55;
      capMonumentRef.current.position.y = 2.55 + Math.sin(t * 1.5) * 0.11;
    }
  });

  const handleShowroomPointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    isDraggingShowroomRef.current = true;
    dragMovedRef.current = false;
    dragStartXRef.current = e.clientX;
    document.body.style.cursor = 'grabbing';
  };

  const isLight = theme === 'light';

  return (
    <>
      {/* ========= ZONE 4: INTERACTIVE 3D PROJECT SHOWROOM ========= */}
      <group>
        <mesh position={[0, 0.03, ZONE_Z_POSITIONS.projects - 1]} receiveShadow>
          <cylinderGeometry args={[12.8, 13.2, 0.06, 64]} />
          <meshStandardMaterial
            color={isLight ? '#2D2240' : '#110D18'}
            metalness={0.8}
            roughness={0.26}
          />
        </mesh>
        <mesh position={[0, 0.068, ZONE_Z_POSITIONS.projects - 1]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[12.2, 12.45, 72]} />
          <meshStandardMaterial color="#FF32C8" emissive="#FF32C8" emissiveIntensity={1.25} />
        </mesh>

        {/* Rotatable Curved Arc of 7 Project Monoliths (Drag horizontally to explore!) */}
        <group
          ref={showroomGroupRef}
          position={[0, 0, ZONE_Z_POSITIONS.projects - 1.5]}
          onPointerDown={handleShowroomPointerDown}
          onPointerOver={() => {
            if (!isDraggingShowroomRef.current) document.body.style.cursor = 'grab';
          }}
          onPointerOut={() => {
            if (!isDraggingShowroomRef.current) document.body.style.cursor = 'auto';
          }}
        >
          {/* Invisible drag hit volume covering full showroom width */}
          <mesh position={[0, 2.0, -3.5]}>
            <cylinderGeometry args={[12.2, 12.2, 4.2, 32, 1, true]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>

          {PROJECTS.map((project, idx) => {
            const worldT = computeProjectPanelTransform(idx, PROJECTS.length);
            const localZ = worldT.z - (ZONE_Z_POSITIONS.projects - 1.5);
            const isSelected = selectedProjectIndex === idx;
            const isHovered = hoveredIndex === idx;
            return (
              <group key={project.id}>
                <mesh position={[worldT.x, 0.25, localZ]} receiveShadow>
                  <cylinderGeometry args={[0.95, 1.15, 0.45, 24]} />
                  <meshStandardMaterial color={isLight ? '#342748' : '#181221'} metalness={0.85} roughness={0.24} />
                </mesh>
                <mesh position={[worldT.x, 0.48, localZ]} rotation={[-Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[0.88, 0.96, 32]} />
                  <meshStandardMaterial
                    color={project.accentColor}
                    emissive={project.accentColor}
                    emissiveIntensity={isSelected || isHovered ? 2.2 : 1.0}
                  />
                </mesh>

                <group
                  ref={(el) => {
                    panelRefs.current[idx] = el;
                  }}
                  position={[worldT.x, worldT.y, localZ]}
                  rotation={[0, worldT.rotY, 0]}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!dragMovedRef.current) {
                      onSelectProject(idx);
                    }
                  }}
                  onPointerOver={(e) => {
                    e.stopPropagation();
                    setHoveredIndex(idx);
                    document.body.style.cursor = 'pointer';
                  }}
                  onPointerOut={() => {
                    setHoveredIndex((prev) => (prev === idx ? null : prev));
                    document.body.style.cursor = isDraggingShowroomRef.current ? 'grabbing' : 'grab';
                  }}
                >
                  <mesh castShadow>
                    <boxGeometry args={[2.8, 1.9, 0.1]} />
                    <meshStandardMaterial
                      color={isSelected ? '#D9A441' : '#35264B'}
                      metalness={0.92}
                      roughness={0.2}
                    />
                  </mesh>
                  <mesh position={[0, 0, 0.02]}>
                    <boxGeometry args={[2.68, 1.78, 0.08]} />
                    <meshStandardMaterial
                      color={project.accentColor}
                      emissive={project.accentColor}
                      emissiveIntensity={isSelected || isHovered ? 1.2 : 0.48}
                    />
                  </mesh>
                  <mesh position={[0, 0, 0.065]}>
                    <planeGeometry args={[2.58, 1.68]} />
                    <meshBasicMaterial map={projectTextures[idx]} />
                  </mesh>
                </group>
              </group>
            );
          })}
        </group>
      </group>

      {/* ========= ZONE 5: EDUCATION — OPEN ILLUMINATED ROAD & MILESTONE ORBS (No Corridor Wall) ========= */}
      <group position={[0, 0, ZONE_Z_POSITIONS.education]}>
        {/* Sweeping Illuminated Highway Road ending cleanly before Certificates rotunda */}
        <mesh position={[0, 0.03, -3.2]} receiveShadow>
          <boxGeometry args={[5.4, 0.06, 13.5]} />
          <meshStandardMaterial color={isLight ? '#342A47' : '#100D17'} metalness={0.45} roughness={0.6} />
        </mesh>
        {[-2.62, 2.62].map((rx, i) => (
          <mesh key={i} position={[rx, 0.08, -3.2]}>
            <boxGeometry args={[0.12, 0.08, 13.5]} />
            <meshStandardMaterial color="#D9A441" emissive="#D9A441" emissiveIntensity={1.6} />
          </mesh>
        ))}
        {Array.from({ length: 8 }).map((_, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              roadDashRefs.current[idx] = el;
            }}
            position={[0, 0.068, 3.5 - idx * 2.0]}
          >
            <boxGeometry args={[0.16, 0.02, 1.05]} />
            <meshStandardMaterial color="#FF32C8" emissive="#FF32C8" emissiveIntensity={1.35} />
          </mesh>
        ))}

        {/* Golden Graduation Cap Monument positioned cleanly to the side of the road (corridor open!) */}
        <group position={[3.85, 0, -7.2]}>
          <mesh position={[0, 0.9, 0]} receiveShadow>
            <cylinderGeometry args={[0.72, 0.94, 1.8, 24]} />
            <meshStandardMaterial color={isLight ? '#34274A' : '#211732'} metalness={0.85} roughness={0.24} />
          </mesh>
          <mesh position={[0, 1.82, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.64, 0.74, 28]} />
            <meshStandardMaterial color="#D9A441" emissive="#D9A441" emissiveIntensity={1.5} />
          </mesh>
          <group ref={capMonumentRef} position={[0, 2.55, 0]}>
            <mesh position={[0, -0.18, 0]}>
              <cylinderGeometry args={[0.48, 0.56, 0.36, 20]} />
              <meshStandardMaterial color="#D9A441" metalness={0.95} roughness={0.18} />
            </mesh>
            <mesh position={[0, 0.08, 0]} rotation={[0.12, 0.4, 0]}>
              <boxGeometry args={[1.4, 0.09, 1.4]} />
              <meshStandardMaterial
                color="#D9A441"
                emissive="#D9A441"
                emissiveIntensity={0.45}
                metalness={0.95}
                roughness={0.16}
              />
            </mesh>
          </group>
        </group>

        {/* 3 Glowing Milestone Holographic Spheres on Lit Pedestals */}
        {EDUCATION_MILESTONES.map((milestone, idx) => {
          const xPos = idx === 0 ? 1.2 : idx === 1 ? -1.4 : -2.1;
          const orbRadius = idx === 0 ? 1.05 : 0.78;
          return (
            <group key={milestone.id} position={[xPos, 0, milestone.zOffset]}>
              {/* Circular Pedestal */}
              <mesh position={[0, 0.22, 0]} receiveShadow>
                <cylinderGeometry args={[orbRadius + 0.15, orbRadius + 0.35, 0.44, 32]} />
                <meshStandardMaterial color="#1A1326" metalness={0.86} roughness={0.22} />
              </mesh>
              <mesh position={[0, 0.46, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[orbRadius + 0.05, orbRadius + 0.16, 36]} />
                <meshStandardMaterial
                  color={idx === 0 ? '#D9A441' : '#FF32C8'}
                  emissive={idx === 0 ? '#D9A441' : '#FF32C8'}
                  emissiveIntensity={1.6}
                />
              </mesh>

              {/* Glowing Holographic Orb */}
              <group
                ref={(el) => {
                  eduOrbRefs.current[idx] = el;
                }}
                position={[0, idx === 0 ? 2.15 : 1.68, 0]}
              >
                <mesh>
                  <circleGeometry args={[orbRadius, 40]} />
                  <meshBasicMaterial map={eduOrbTextures[idx]} side={THREE.DoubleSide} />
                </mesh>
                <mesh>
                  <torusGeometry args={[orbRadius + 0.05, 0.03, 12, 48]} />
                  <meshStandardMaterial
                    color={idx === 0 ? '#D9A441' : '#FF32C8'}
                    emissive={idx === 0 ? '#D9A441' : '#FF32C8'}
                    emissiveIntensity={1.4}
                  />
                </mesh>
              </group>
            </group>
          );
        })}
      </group>
    </>
  );
}
