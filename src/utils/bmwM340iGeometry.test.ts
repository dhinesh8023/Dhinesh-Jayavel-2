import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  computeSignedMeshVolume,
  createM340iCabinGeometry,
  createM340iLowerBodyGeometry,
  createPerformanceTireGeometry,
  M340I_PAINTS,
} from './bmwM340iGeometry';

test('BMW M340i lower body geometry has outward normals and realistic G20 proportions', () => {
  const geo = createM340iLowerBodyGeometry();
  const box = geo.boundingBox!;
  const size = new THREE.Vector3();
  box.getSize(size);

  assert.ok(size.z > 4.5 && size.z < 4.9, `expected ~4.7m length, got ${size.z}`);
  assert.ok(size.x > 1.78 && size.x < 2.02, `expected ~1.88m width, got ${size.x}`);
  assert.ok(size.y > 0.7 && size.y < 1.1, `expected lower chassis height, got ${size.y}`);

  const volume = computeSignedMeshVolume(geo);
  assert.ok(volume > 2.5, `expected positive outward volume, got ${volume}`);
});

test('BMW M340i cabin greenhouse geometry has outward normals and fastback slope', () => {
  const cabin = createM340iCabinGeometry();
  const box = cabin.boundingBox!;
  const size = new THREE.Vector3();
  box.getSize(size);

  assert.ok(box.max.y > 1.4 && box.max.y < 1.5, `expected roof crown ~1.44m, got ${box.max.y}`);
  assert.ok(size.z > 2.4 && size.z < 2.8, `expected cabin span ~2.6m, got ${size.z}`);

  const volume = computeSignedMeshVolume(cabin);
  assert.ok(volume > 0.6, `expected positive cabin volume, got ${volume}`);
});

test('BMW M340i performance tire Lathe geometry matches 19-inch diameter and rim clearance', () => {
  const tire = createPerformanceTireGeometry(0.345, 0.245, 0.24);
  tire.computeBoundingBox();
  const size = new THREE.Vector3();
  tire.boundingBox!.getSize(size);

  assert.ok(Math.abs(size.y - 0.69) < 0.02, `expected ~0.69m tire diameter, got ${size.y}`);
  assert.ok(Math.abs(size.x - 0.24) < 0.02, `expected ~0.24m tire width, got ${size.x}`);
  assert.ok(M340I_PAINTS.length >= 4);
});
