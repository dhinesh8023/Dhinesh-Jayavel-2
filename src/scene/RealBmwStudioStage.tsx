import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { loadKeyedStudioTexture, type KeyedStudioAsset } from '../utils/imageMatte';

export const REAL_BMW_M340I_PHOTO = '/assets/aistudio/image_fcc52e48.png';

interface RealBmwStudioStageProps {
  /** Base visual width of the real M340i stage cutout in world meters. */
  width?: number;
  /** Subtle ambient yaw float when stationary so the stage feels alive without spinning wheels. */
  gentleFloat?: boolean;
  reducedMotion?: boolean;
  isLight?: boolean;
}

function createStudioContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);

  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 118);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.78)');
  grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.36)');
  grad.addColorStop(0.85, 'rgba(0, 0, 0, 0.08)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Displays the real studio BMW M340i G20 LCI photograph (/assets/aistudio/image_fcc52e48.png)
 * with its white background cleanly flood-fill keyed transparent, seated flush on the 3D turntable
 * with a soft grounded contact shadow and subtle camera-facing orientation.
 */
export function RealBmwStudioStage({
  width = 5.45,
  gentleFloat = true,
  reducedMotion = false,
  isLight = false,
}: RealBmwStudioStageProps) {
  const { gl, invalidate } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const [asset, setAsset] = useState<KeyedStudioAsset | null>(null);

  const shadowTex = useMemo(() => createStudioContactShadowTexture(), []);

  useEffect(() => {
    return () => {
      shadowTex.dispose();
    };
  }, [shadowTex]);

  useEffect(() => {
    let active = true;
    const maxAniso = Math.min(gl.capabilities.getMaxAnisotropy(), 8);
    loadKeyedStudioTexture(REAL_BMW_M340I_PHOTO, maxAniso)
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

  useFrame((state) => {
    const grp = groupRef.current;
    if (!grp) return;
    // Gently orient toward active camera horizontally while staying firmly planted on turntable
    const dx = state.camera.position.x - grp.getWorldPosition(_worldPos).x;
    const dz = state.camera.position.z - _worldPos.z;
    const yawToCam = Math.atan2(dx, Math.max(1.5, dz)) * 0.42;
    const floatYaw = !reducedMotion && gentleFloat ? Math.sin(state.clock.elapsedTime * 0.55) * 0.045 : 0;
    grp.rotation.y = yawToCam + floatYaw;
  });

  const height = asset ? width / asset.aspectRatio : width * 0.46;

  return (
    <group ref={groupRef}>
      {/* Grounded Elliptical Contact Shadow on Turntable */}
      <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width * 0.96, 2.7]} />
        <meshBasicMaterial
          map={shadowTex}
          transparent
          depthWrite={false}
          opacity={isLight ? 0.62 : 0.9}
        />
      </mesh>

      {/* Keyed Real Studio BMW M340i G20 LCI Display Plane Seated Flush on Tires */}
      {asset && (
        <mesh position={[0, height * 0.5 - 0.04, 0.12]}>
          <planeGeometry args={[width, height]} />
          <meshBasicMaterial
            map={asset.texture}
            transparent
            alphaTest={0.04}
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
}

const _worldPos = new THREE.Vector3();
