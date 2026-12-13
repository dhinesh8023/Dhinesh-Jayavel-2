import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { computeHomeAboutDoorOpen, HOME_ABOUT_PORTAL_Z } from '../utils/cameraPath';
import type { ThemeMode } from '../utils/webglSupport';

interface HomeAboutPortalDoorProps {
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  theme: ThemeMode;
}

/**
 * Bidirectional 3D motorized garage vault door between Home and About.
 * Starts closed at Home, parts open cleanly left/right as the user transitions
 * into About, and glides closed again when returning back to Home.
 */
export function HomeAboutPortalDoor({
  scrollProgressRef,
  reducedMotion,
  theme,
}: HomeAboutPortalDoorProps) {
  const leftDoorRef = useRef<THREE.Group>(null);
  const rightDoorRef = useRef<THREE.Group>(null);
  const seamGlowLeftRef = useRef<THREE.MeshStandardMaterial>(null);
  const seamGlowRightRef = useRef<THREE.MeshStandardMaterial>(null);
  const headerBeaconRef = useRef<THREE.MeshStandardMaterial>(null);
  const openCurrentRef = useRef(0);
  const lastDomStateRef = useRef<string>('');

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 0.12);
    const { openAmount, doorState } = computeHomeAboutDoorOpen(scrollProgressRef.current);

    if (reducedMotion) {
      openCurrentRef.current = openAmount;
    } else {
      openCurrentRef.current = THREE.MathUtils.damp(
        openCurrentRef.current,
        openAmount,
        7.5,
        dt,
      );
    }

    const slideOffset = openCurrentRef.current * 4.35;
    if (leftDoorRef.current) {
      leftDoorRef.current.position.x = -2.14 - slideOffset;
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.position.x = 2.14 + slideOffset;
    }

    const seamIntensity = 2.1 - openCurrentRef.current * 1.35;
    if (seamGlowLeftRef.current) seamGlowLeftRef.current.emissiveIntensity = seamIntensity;
    if (seamGlowRightRef.current) seamGlowRightRef.current.emissiveIntensity = seamIntensity;
    if (headerBeaconRef.current) {
      headerBeaconRef.current.emissiveIntensity = 1.1 + openCurrentRef.current * 1.2;
    }

    const stateKey = `${doorState}:${openAmount.toFixed(2)}`;
    if (lastDomStateRef.current !== stateKey && typeof document !== 'undefined') {
      lastDomStateRef.current = stateKey;
      const root = document.querySelector<HTMLElement>('[data-door-state]');
      if (root) {
        root.dataset.doorState = doorState;
        root.dataset.doorOpen = openAmount.toFixed(2);
      }
    }
  });

  const isLight = theme === 'light';
  const wallColor = isLight ? '#382B52' : '#130D1F';
  const doorColor = isLight ? '#453566' : '#181026';

  return (
    <group position={[0, 0, HOME_ABOUT_PORTAL_Z]}>
      {/* Solid Structural Bulkhead Walls Framing Both Sides of Portal */}
      <mesh position={[-7.8, 3.1, 0]} receiveShadow>
        <boxGeometry args={[6.8, 6.2, 0.55]} />
        <meshStandardMaterial color={wallColor} metalness={0.72} roughness={0.38} />
      </mesh>
      <mesh position={[7.8, 3.1, 0]} receiveShadow>
        <boxGeometry args={[6.8, 6.2, 0.55]} />
        <meshStandardMaterial color={wallColor} metalness={0.72} roughness={0.38} />
      </mesh>

      {/* Solid Door Jamb Pillars */}
      {[-4.35, 4.35].map((jx, idx) => (
        <group key={idx} position={[jx, 0, 0.12]}>
          <mesh position={[0, 2.75, 0]} castShadow>
            <boxGeometry args={[0.45, 5.5, 0.68]} />
            <meshStandardMaterial color={isLight ? '#2C2142' : '#100B19'} metalness={0.88} roughness={0.24} />
          </mesh>
          <mesh position={[jx < 0 ? 0.24 : -0.24, 2.75, 0]}>
            <boxGeometry args={[0.05, 5.2, 0.14]} />
            <meshStandardMaterial color="#D9A441" emissive="#D9A441" emissiveIntensity={1.25} />
          </mesh>
        </group>
      ))}

      {/* Upper Structural Transom Lintel */}
      <mesh position={[0, 5.85, 0.08]}>
        <boxGeometry args={[18.2, 1.4, 0.72]} />
        <meshStandardMaterial color={wallColor} metalness={0.78} roughness={0.32} />
      </mesh>
      <mesh position={[0, 5.18, 0.45]}>
        <boxGeometry args={[8.9, 0.16, 0.16]} />
        <meshStandardMaterial
          ref={headerBeaconRef}
          color="#FF32C8"
          emissive="#FF32C8"
          emissiveIntensity={1.2}
        />
      </mesh>

      {/* Threshold Floor Sill */}
      <mesh position={[0, 0.035, 0]}>
        <boxGeometry args={[8.8, 0.06, 0.62]} />
        <meshStandardMaterial color="#D9A441" emissive="#D9A441" emissiveIntensity={0.8} metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Left Armored Sliding Vault Door */}
      <group ref={leftDoorRef} position={[-2.14, 2.55, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[4.24, 5.02, 0.26]} />
          <meshStandardMaterial color={doorColor} metalness={0.86} roughness={0.26} />
        </mesh>
        {/* Recessed Deep Purple Armored Panel */}
        <mesh position={[-0.12, 0, 0.145]}>
          <boxGeometry args={[3.5, 3.85, 0.04]} />
          <meshStandardMaterial color="#30104F" metalness={0.74} roughness={0.32} />
        </mesh>
        {/* Gold Hydraulic Cross Braces */}
        <mesh position={[0, 1.15, 0.17]}>
          <boxGeometry args={[3.8, 0.12, 0.05]} />
          <meshStandardMaterial color="#D9A441" metalness={0.92} roughness={0.2} />
        </mesh>
        <mesh position={[0, -1.15, 0.17]}>
          <boxGeometry args={[3.8, 0.12, 0.05]} />
          <meshStandardMaterial color="#D9A441" metalness={0.92} roughness={0.2} />
        </mesh>
        {/* Center Meeting Laser Seal Strip */}
        <mesh position={[2.08, 0, 0.15]}>
          <boxGeometry args={[0.08, 4.9, 0.06]} />
          <meshStandardMaterial
            ref={seamGlowLeftRef}
            color="#FF32C8"
            emissive="#FF32C8"
            emissiveIntensity={2.0}
          />
        </mesh>
      </group>

      {/* Right Armored Sliding Vault Door */}
      <group ref={rightDoorRef} position={[2.14, 2.55, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[4.24, 5.02, 0.26]} />
          <meshStandardMaterial color={doorColor} metalness={0.86} roughness={0.26} />
        </mesh>
        <mesh position={[0.12, 0, 0.145]}>
          <boxGeometry args={[3.5, 3.85, 0.04]} />
          <meshStandardMaterial color="#30104F" metalness={0.74} roughness={0.32} />
        </mesh>
        <mesh position={[0, 1.15, 0.17]}>
          <boxGeometry args={[3.8, 0.12, 0.05]} />
          <meshStandardMaterial color="#D9A441" metalness={0.92} roughness={0.2} />
        </mesh>
        <mesh position={[0, -1.15, 0.17]}>
          <boxGeometry args={[3.8, 0.12, 0.05]} />
          <meshStandardMaterial color="#D9A441" metalness={0.92} roughness={0.2} />
        </mesh>
        <mesh position={[-2.08, 0, 0.15]}>
          <boxGeometry args={[0.08, 4.9, 0.06]} />
          <meshStandardMaterial
            ref={seamGlowRightRef}
            color="#FF32C8"
            emissive="#FF32C8"
            emissiveIntensity={2.0}
          />
        </mesh>
      </group>
    </group>
  );
}
