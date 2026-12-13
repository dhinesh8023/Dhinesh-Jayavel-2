import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SERVICES } from '../data/portfolioData';
import { ZONE_Z_POSITIONS } from '../utils/cameraPath';
import { createServiceCardTexture, type ThemeMode } from '../utils/webglSupport';

interface ServicesAndContactZonesProps {
  reducedMotion: boolean;
  theme: ThemeMode;
  selectedServiceIndex: number;
  onSelectService: (index: number) => void;
  envelopeOpen: boolean;
}

export function ServicesAndContactZones({
  reducedMotion,
  theme,
  selectedServiceIndex,
  onSelectService,
  envelopeOpen,
}: ServicesAndContactZonesProps) {
  const serviceNodeRefs = useRef<(THREE.Mesh | null)[]>([]);
  const globeRef = useRef<THREE.Group>(null);
  const satellitesRef = useRef<THREE.Group>(null);
  const envelopeFlapRef = useRef<THREE.Group>(null);
  const envelopeBodyRef = useRef<THREE.Group>(null);
  const [hoveredSvc, setHoveredSvc] = useState<number | null>(null);

  const serviceTextures = useMemo(() => {
    return SERVICES.map((svc, idx) =>
      createServiceCardTexture(
        svc.number,
        svc.title,
        idx % 2 === 0 ? '#FF32C8' : '#D9A441',
      ),
    );
  }, []);

  useEffect(() => {
    return () => {
      serviceTextures.forEach((t) => t.dispose());
    };
  }, [serviceTextures]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = state.clock.elapsedTime;

    if (!reducedMotion) {
      serviceNodeRefs.current.forEach((mesh, idx) => {
        if (!mesh) return;
        mesh.rotation.y += dt * (0.62 + idx * 0.06);
        mesh.rotation.x += dt * 0.24;
        mesh.position.y = 3.25 + Math.sin(t * 1.65 + idx) * 0.14;
      });

      if (globeRef.current) {
        globeRef.current.rotation.y += dt * 0.34;
        globeRef.current.position.y = 2.2 + Math.sin(t * 1.35) * 0.1;
      }
      if (satellitesRef.current) {
        satellitesRef.current.rotation.y -= dt * 0.56;
        satellitesRef.current.rotation.z = Math.sin(t * 0.65) * 0.22;
        satellitesRef.current.position.y = 2.2 + Math.sin(t * 1.35) * 0.1;
      }
      if (envelopeBodyRef.current) {
        envelopeBodyRef.current.position.y = 1.45 + Math.sin(t * 1.75) * 0.13;
      }
    }

    if (envelopeFlapRef.current) {
      const targetRot = envelopeOpen ? -Math.PI * 0.68 : 0;
      envelopeFlapRef.current.rotation.x = THREE.MathUtils.damp(
        envelopeFlapRef.current.rotation.x,
        targetRot,
        7,
        dt,
      );
    }
  });

  const isLight = theme === 'light';

  return (
    <>
      {/* ========= ZONE 7: SERVICES — 3D DEVELOPER WORKSPACE (Matching Panel 7 Pedestal Hologram Row) ========= */}
      <group position={[2.4, 0, ZONE_Z_POSITIONS.services]}>
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <cylinderGeometry args={[7.8, 8.3, 0.06, 56]} />
          <meshStandardMaterial color={isLight ? '#2C223E' : '#120E19'} metalness={0.84} roughness={0.24} />
        </mesh>

        {/* 6 Illuminated Circular Pedestals with Holographic Service Cards + Floating Sculptures */}
        {SERVICES.map((svc, idx) => {
          const angle = ((idx - 2.5) / SERVICES.length) * Math.PI * 0.95;
          const r = 5.0;
          const x = Math.sin(angle) * r;
          const z = Math.cos(angle) * r * 0.65 - 2.0;
          const active = selectedServiceIndex === idx || hoveredSvc === idx;

          return (
            <group
              key={svc.id}
              position={[x, 0, z]}
              rotation={[0, -angle * 0.45, 0]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectService(idx);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredSvc(idx);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoveredSvc((prev) => (prev === idx ? null : prev));
                document.body.style.cursor = 'auto';
              }}
            >
              {/* Circular Pedestal */}
              <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.85, 1.04, 0.7, 28]} />
                <meshStandardMaterial color={isLight ? '#34274A' : '#191324'} metalness={0.85} roughness={0.24} />
              </mesh>
              <mesh position={[0, 0.72, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.78, 0.88, 32]} />
                <meshStandardMaterial
                  color={active ? '#FF32C8' : '#D9A441'}
                  emissive={active ? '#FF32C8' : '#D9A441'}
                  emissiveIntensity={active ? 1.9 : 1.05}
                />
              </mesh>

              {/* Upright Holographic Service Card */}
              <group position={[0, 1.85, 0]}>
                <mesh castShadow>
                  <boxGeometry args={[1.48, 2.02, 0.08]} />
                  <meshStandardMaterial
                    color={active ? '#FF32C8' : '#33254A'}
                    emissive={active ? '#FF32C8' : '#4C1D95'}
                    emissiveIntensity={active ? 0.6 : 0.25}
                    metalness={0.88}
                    roughness={0.2}
                  />
                </mesh>
                <mesh position={[0, 0, 0.045]}>
                  <planeGeometry args={[1.38, 1.92]} />
                  <meshBasicMaterial map={serviceTextures[idx]} />
                </mesh>
                <mesh position={[0, 0, -0.045]} rotation={[0, Math.PI, 0]}>
                  <planeGeometry args={[1.38, 1.92]} />
                  <meshBasicMaterial map={serviceTextures[idx]} />
                </mesh>
              </group>

              {/* Rotating 3D Geometric Crown Emblem */}
              <mesh
                ref={(el) => {
                  serviceNodeRefs.current[idx] = el;
                }}
                position={[0, 3.25, 0]}
                castShadow
              >
                {idx % 3 === 0 && <icosahedronGeometry args={[0.3, 0]} />}
                {idx % 3 === 1 && <octahedronGeometry args={[0.32, 0]} />}
                {idx % 3 === 2 && <dodecahedronGeometry args={[0.29, 0]} />}
                <meshStandardMaterial
                  color={active ? '#FF32C8' : '#D9A441'}
                  metalness={0.92}
                  roughness={0.18}
                  emissive={active ? '#30104F' : '#14091E'}
                  emissiveIntensity={active ? 0.8 : 0.35}
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* ========= ZONE 8: CONTACT — 3D COMMUNICATION SPACE (Matching Panel 8 Right-Stage Globe) ========= */}
      <group position={[0, 0, ZONE_Z_POSITIONS.contact]}>
        <mesh position={[1.55, 0.03, 0]} receiveShadow>
          <cylinderGeometry args={[3.4, 3.8, 0.08, 48]} />
          <meshStandardMaterial color={isLight ? '#2C223E' : '#120E19'} metalness={0.84} roughness={0.24} />
        </mesh>
        <mesh position={[1.55, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.15, 2.32, 48]} />
          <meshStandardMaterial color="#FF32C8" emissive="#FF32C8" emissiveIntensity={1.45} />
        </mesh>

        {/* Floating 3D Globe on Lit Pedestal */}
        <group ref={globeRef} position={[1.55, 2.2, 0]}>
          <mesh>
            <sphereGeometry args={[1.52, 32, 32]} />
            <meshPhysicalMaterial
              color={isLight ? '#4C1D95' : '#1A102B'}
              emissive={isLight ? '#2E1065' : '#0E071B'}
              emissiveIntensity={isLight ? 0.35 : 0.2}
              metalness={0.65}
              roughness={0.24}
              clearcoat={0.8}
            />
          </mesh>
          <mesh>
            <sphereGeometry args={[1.55, 20, 14]} />
            <meshBasicMaterial color="#FF32C8" wireframe transparent opacity={isLight ? 0.58 : 0.44} />
          </mesh>
          <mesh position={[1.0, 0.38, 1.05]}>
            <sphereGeometry args={[0.11, 16, 16]} />
            <meshStandardMaterial color="#D9A441" emissive="#D9A441" emissiveIntensity={2.4} />
          </mesh>
        </group>

        {/* Orbiting Communication Nodes */}
        <group ref={satellitesRef} position={[1.55, 2.2, 0]}>
          <mesh rotation={[Math.PI / 2.2, 0.2, 0]}>
            <torusGeometry args={[2.3, 0.025, 12, 64]} />
            <meshStandardMaterial color="#D9A441" emissive="#D9A441" emissiveIntensity={1.25} />
          </mesh>
          {[0, 1, 2].map((satIdx) => {
            const ang = (satIdx / 3) * Math.PI * 2;
            return (
              <mesh
                key={satIdx}
                position={[Math.cos(ang) * 2.3, Math.sin(ang) * 0.45, Math.sin(ang) * 2.3]}
              >
                <boxGeometry args={[0.24, 0.24, 0.24]} />
                <meshStandardMaterial
                  color={satIdx === 0 ? '#FF32C8' : '#D9A441'}
                  emissive={satIdx === 0 ? '#FF32C8' : '#D9A441'}
                  emissiveIntensity={1.4}
                  metalness={0.85}
                  roughness={0.2}
                />
              </mesh>
            );
          })}
        </group>

        {/* Animated 3D Metallic Envelope tucked neatly beside Pedestal */}
        <group ref={envelopeBodyRef} position={[0.25, 1.15, 2.15]} rotation={[0, -0.35, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1.25, 0.82, 0.12]} />
            <meshStandardMaterial color="#1F182B" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0, 0.065]}>
            <boxGeometry args={[1.15, 0.72, 0.02]} />
            <meshStandardMaterial color="#D9A441" metalness={0.94} roughness={0.18} />
          </mesh>
          <mesh position={[0, -0.04, 0.082]}>
            <cylinderGeometry args={[0.12, 0.12, 0.03, 24]} />
            <meshStandardMaterial color="#FF32C8" emissive="#FF32C8" emissiveIntensity={1.5} />
          </mesh>
          <group ref={envelopeFlapRef} position={[0, 0.41, 0.065]}>
            <mesh position={[0, -0.18, 0.01]} rotation={[0, 0, Math.PI]}>
              <coneGeometry args={[0.58, 0.38, 4]} />
              <meshStandardMaterial color="#2D2240" metalness={0.9} roughness={0.22} />
            </mesh>
          </group>
        </group>
      </group>
    </>
  );
}
