import { memo, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { CertificateItem, SkillItem } from '../data/portfolioData';
import {
  adaptCameraPoseForViewport,
  getProjectFocusPose,
  interpolateCorridorPose,
  ZONE_Z_POSITIONS,
  type SkillCategoryFilter,
} from '../utils/cameraPath';
import type { PhotoThemeId } from '../utils/photoThemes';
import { createShowroomFloorTextures, type ThemeMode } from '../utils/webglSupport';
import { GarageHeroZone } from './GarageHeroZone';
import { HomeAboutPortalDoor } from './HomeAboutPortalDoor';
import { ProfileAndSkillsZones } from './ProfileAndSkillsZones';
import { ProjectsAndRoadZones } from './ProjectsAndRoadZones';
import { CertificatesGallery3D } from './CertificatesGallery3D';
import { ServicesAndContactZones } from './ServicesAndContactZones';

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3(-0.35, 0.95, -0.2);
const _smoothedPointer = { x: 0, y: 0 };
const _darkBgColor = new THREE.Color('#08070D');
const _lightBgColor = new THREE.Color('#ECE6F6');

interface SceneControllerProps {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  isCertificatesActive: boolean;
  reducedMotion: boolean;
  isSoftwareGl: boolean;
  theme: ThemeMode;
  homePhotoTheme: PhotoThemeId;
  skillFilter: SkillCategoryFilter;
  selectedProjectIndex: number | null;
  projectsCount: number;
  selectedSkillId: string | null;
  onSelectSkill: (skill: SkillItem) => void;
  onSelectProject: (index: number) => void;
  certificates: CertificateItem[];
  targetCertIndex: number;
  certModalOpen: boolean;
  autoSpinCerts: boolean;
  certSpinPulse: number;
  onActiveFrontCertChange: (index: number) => void;
  onSelectCertificate: (index: number) => void;
  onCertManualInteraction: () => void;
  selectedServiceIndex: number;
  onSelectService: (index: number) => void;
  envelopeOpen: boolean;
  onReady: () => void;
}

function SceneEnvironmentSetup({
  isSoftwareGl,
  onReady,
}: {
  isSoftwareGl: boolean;
  onReady: () => void;
}) {
  const { gl, scene, camera, invalidate } = useThree();

  useEffect(() => {
    const pmremGenerator = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    if (!isSoftwareGl) {
      gl.compile(scene, camera);
    }
    invalidate();
    onReady();

    return () => {
      envTarget.dispose();
      scene.environment = null;
    };
  }, [gl, scene, camera, isSoftwareGl, invalidate, onReady]);

  useEffect(() => {
    if (!isSoftwareGl) return;
    let alive = true;
    let timer = 0;
    const schedule = () => {
      if (!alive) return;
      timer = window.setTimeout(() => {
        if (!alive) return;
        invalidate();
        schedule();
      }, 34);
    };
    schedule();
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [isSoftwareGl, invalidate]);

  return null;
}

function SceneAtmosphereRig({
  theme,
  reducedMotion,
  isSoftwareGl,
}: {
  theme: ThemeMode;
  reducedMotion: boolean;
  isSoftwareGl: boolean;
}) {
  const { scene } = useThree();

  useFrame((_state, delta) => {
    const dt = Math.min(delta, isSoftwareGl ? 0.35 : 0.08);
    const targetColor = theme === 'light' ? _lightBgColor : _darkBgColor;
    const targetDensity = theme === 'light' ? 0.0075 : 0.016;

    if (scene.background instanceof THREE.Color) {
      if (reducedMotion || isSoftwareGl) {
        scene.background.copy(targetColor);
      } else {
        scene.background.lerp(targetColor, 1 - Math.exp(-7 * dt));
      }
    }
    if (scene.fog instanceof THREE.FogExp2) {
      if (reducedMotion || isSoftwareGl) {
        scene.fog.color.copy(targetColor);
        scene.fog.density = targetDensity;
      } else {
        const k = 1 - Math.exp(-7 * dt);
        scene.fog.color.lerp(targetColor, k);
        scene.fog.density = THREE.MathUtils.damp(scene.fog.density, targetDensity, 7, dt);
      }
    }
  });

  return null;
}

function CameraRig({
  scrollProgressRef,
  pointerRef,
  selectedProjectIndex,
  projectsCount,
  certModalOpen,
  reducedMotion,
  isSoftwareGl,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  selectedProjectIndex: number | null;
  projectsCount: number;
  certModalOpen: boolean;
  reducedMotion: boolean;
  isSoftwareGl: boolean;
}) {
  const { camera, size } = useThree();
  const initializedRef = useRef(false);

  useFrame((_state, delta) => {
    const dt = Math.min(delta, isSoftwareGl ? 0.35 : 0.08);

    let desired = interpolateCorridorPose(scrollProgressRef.current);

    if (selectedProjectIndex !== null) {
      desired = getProjectFocusPose(selectedProjectIndex, projectsCount);
    } else if (certModalOpen) {
      desired = {
        position: { x: 0, y: 2.25, z: ZONE_Z_POSITIONS.certificates + 7.2 },
        target: { x: 0, y: 2.05, z: ZONE_Z_POSITIONS.certificates },
        fov: 36,
      };
    }

    const viewportAspect = size.height > 0 ? size.width / size.height : 1.6;
    desired = adaptCameraPoseForViewport(desired, viewportAspect);

    if (reducedMotion) {
      _smoothedPointer.x = 0;
      _smoothedPointer.y = 0;
    } else {
      const pDamp = isSoftwareGl ? 14.0 : 6.2;
      _smoothedPointer.x = THREE.MathUtils.damp(_smoothedPointer.x, pointerRef.current.x, pDamp, dt);
      _smoothedPointer.y = THREE.MathUtils.damp(_smoothedPointer.y, pointerRef.current.y, pDamp, dt);
    }

    const parallaxX = reducedMotion ? 0 : _smoothedPointer.x * 0.36;
    const parallaxY = reducedMotion ? 0 : _smoothedPointer.y * 0.18;

    _targetPos.set(
      desired.position.x + parallaxX,
      desired.position.y + parallaxY,
      desired.position.z,
    );
    _targetLook.set(desired.target.x, desired.target.y, desired.target.z);

    if (!initializedRef.current || reducedMotion) {
      camera.position.copy(_targetPos);
      _currentLook.copy(_targetLook);
      if (camera instanceof THREE.PerspectiveCamera) {
        camera.fov = desired.fov;
        camera.updateProjectionMatrix();
      }
      camera.lookAt(_currentLook);
      initializedRef.current = true;
      return;
    }

    const dampFactor = isSoftwareGl ? 18.0 : 7.8;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, dampFactor, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, dampFactor, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, dampFactor, dt);

    _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _targetLook.x, dampFactor, dt);
    _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _targetLook.y, dampFactor, dt);
    _currentLook.z = THREE.MathUtils.damp(_currentLook.z, _targetLook.z, dampFactor, dt);

    if (camera instanceof THREE.PerspectiveCamera) {
      const nextFov = THREE.MathUtils.damp(camera.fov, desired.fov, isSoftwareGl ? 16.0 : 7.2, dt);
      if (Math.abs(nextFov - camera.fov) > 0.015) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }
    }

    camera.lookAt(_currentLook);
  });

  return null;
}

function ContinuousShowroomFloor({ theme }: { theme: ThemeMode }) {
  const { gl, invalidate } = useThree();
  const { map, roughnessMap } = useMemo(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    return createShowroomFloorTextures(theme, Math.min(maxAniso, 8));
  }, [gl, theme]);

  useEffect(() => {
    invalidate();
    return () => {
      map.dispose();
      roughnessMap.dispose();
    };
  }, [map, roughnessMap, invalidate]);

  const isLight = theme === 'light';

  return (
    <group>
      <mesh position={[0, 0, -110]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[54, 290]} />
        <meshStandardMaterial
          color={isLight ? '#EDE8F6' : '#5c5270'}
          map={map}
          roughnessMap={roughnessMap}
          roughness={isLight ? 0.34 : 0.22}
          metalness={isLight ? 0.25 : 0.55}
          envMapIntensity={isLight ? 0.38 : 0.24}
        />
      </mesh>
      {[-8.4, 8.4].map((gx, i) => (
        <mesh key={i} position={[gx, 0.015, -110]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.14, 270]} />
          <meshBasicMaterial
            color={i === 0 ? '#7E22CE' : '#D9A441'}
            transparent
            opacity={isLight ? 0.42 : 0.52}
          />
        </mesh>
      ))}
    </group>
  );
}

export const AutomotiveUniverseCanvas = memo(function AutomotiveUniverseCanvas(
  props: SceneControllerProps,
) {
  const isLight = props.theme === 'light';
  const bgHex = isLight ? '#ECE6F6' : '#08070D';

  return (
    <div
      data-testid="automotive-3d-viewport"
      className="fixed inset-0 z-0 pointer-events-auto"
    >
      <Canvas
        frameloop={props.isSoftwareGl ? 'demand' : 'always'}
        dpr={props.isSoftwareGl ? 1 : [1, 2]}
        shadows={!props.isSoftwareGl}
        camera={{ position: [2.95, 2.2, 8.35], fov: 44, near: 0.1, far: 180 }}
        gl={{
          antialias: !props.isSoftwareGl,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: isLight ? 1.1 : 1.15,
        }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.domElement.addEventListener('webglcontextlost', (e) => e.preventDefault());
        }}
      >
        <color attach="background" args={[bgHex]} />
        <fogExp2 attach="fog" args={[bgHex, isLight ? 0.0075 : 0.016]} />

        <hemisphereLight
          args={[
            isLight ? '#EDE5FF' : '#5E2B97',
            isLight ? '#C9BEDB' : '#120D1A',
            isLight ? 1.35 : 0.85,
          ]}
        />
        <directionalLight
          position={[8, 14, 10]}
          intensity={isLight ? 2.2 : 1.9}
          color="#FFE7BF"
          castShadow={!props.isSoftwareGl}
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0005}
          shadow-normalBias={0.02}
        />
        <pointLight position={[-6, 4, 2]} intensity={14} distance={24} color="#FF32C8" />
        <pointLight position={[5, 4, -24]} intensity={12} distance={24} color="#D9A441" />
        <pointLight position={[0, 6, -54]} intensity={16} distance={28} color="#9E5CFF" />
        <pointLight position={[0, 5, -86]} intensity={18} distance={32} color="#FF32C8" />
        <pointLight position={[0, 5, -152]} intensity={20} distance={34} color="#D9A441" />
        <pointLight position={[0, 5, -220]} intensity={16} distance={28} color="#FF32C8" />

        <SceneEnvironmentSetup isSoftwareGl={props.isSoftwareGl} onReady={props.onReady} />
        <SceneAtmosphereRig
          theme={props.theme}
          reducedMotion={props.reducedMotion}
          isSoftwareGl={props.isSoftwareGl}
        />
        <CameraRig
          scrollProgressRef={props.scrollProgressRef}
          pointerRef={props.pointerRef}
          selectedProjectIndex={props.selectedProjectIndex}
          projectsCount={props.projectsCount}
          certModalOpen={props.certModalOpen}
          reducedMotion={props.reducedMotion}
          isSoftwareGl={props.isSoftwareGl}
        />

        <ContinuousShowroomFloor theme={props.theme} />

        <GarageHeroZone
          reducedMotion={props.reducedMotion}
          isSoftwareGl={props.isSoftwareGl}
          theme={props.theme}
          homePhotoTheme={props.homePhotoTheme}
        />

        <HomeAboutPortalDoor
          scrollProgressRef={props.scrollProgressRef}
          reducedMotion={props.reducedMotion}
          theme={props.theme}
        />

        <ProfileAndSkillsZones
          reducedMotion={props.reducedMotion}
          theme={props.theme}
          skillFilter={props.skillFilter}
          selectedSkillId={props.selectedSkillId}
          onSelectSkill={props.onSelectSkill}
        />

        <ProjectsAndRoadZones
          reducedMotion={props.reducedMotion}
          theme={props.theme}
          selectedProjectIndex={props.selectedProjectIndex}
          onSelectProject={props.onSelectProject}
        />
        <CertificatesGallery3D
          certificates={props.certificates}
          reducedMotion={props.reducedMotion}
          theme={props.theme}
          targetCertIndex={props.targetCertIndex}
          isModalOpen={props.certModalOpen}
          isActiveSection={props.isCertificatesActive}
          autoSpin={props.autoSpinCerts}
          spinPulse={props.certSpinPulse}
          onActiveFrontChange={props.onActiveFrontCertChange}
          onSelectCertificate={props.onSelectCertificate}
          onManualInteraction={props.onCertManualInteraction}
        />
        <ServicesAndContactZones
          reducedMotion={props.reducedMotion}
          theme={props.theme}
          selectedServiceIndex={props.selectedServiceIndex}
          onSelectService={props.onSelectService}
          envelopeOpen={props.envelopeOpen}
        />
      </Canvas>
    </div>
  );
});
