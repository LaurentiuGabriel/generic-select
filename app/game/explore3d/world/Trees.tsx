/**
 * Procedural tree placement.
 * Instanced meshes for trunks and canopies placed on terrain,
 * avoiding the city center and water areas.
 */

'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { getTerrainHeight } from './Terrain';
import { WORLD_SIZE } from '../engine/constants';

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export default function Trees() {
  const treeCount = 800;

  const { trunkMatrices, canopyMatrices, canopyColors } = useMemo(() => {
    const rand = seededRandom(54321);
    const trunks: THREE.Matrix4[] = [];
    const canopies: THREE.Matrix4[] = [];
    const colors: THREE.Color[] = [];

    const greenPalette = ['#2d6a2e', '#3a8c3f', '#4a7c3f', '#5a9c4f', '#2e5a2e', '#3d7a3d'];

    let placed = 0;
    let attempts = 0;

    while (placed < treeCount && attempts < treeCount * 5) {
      attempts++;
      const x = (rand() - 0.5) * WORLD_SIZE * 1.6;
      const z = (rand() - 0.5) * WORLD_SIZE * 1.6;

      // Skip city center
      const dist = Math.sqrt(x * x + z * z);
      if (dist < 350) continue;

      const h = getTerrainHeight(x, z);
      // Skip water areas
      if (h < 0.5) continue;

      const trunkHeight = 2 + rand() * 3;
      const canopyRadius = 2 + rand() * 3;
      const canopyHeight = canopyRadius * 1.5;

      // Trunk
      const tm = new THREE.Matrix4();
      tm.makeTranslation(x, h + trunkHeight / 2, z);
      const scale = new THREE.Matrix4().makeScale(0.3 + rand() * 0.2, trunkHeight, 0.3 + rand() * 0.2);
      tm.multiply(scale);
      trunks.push(tm);

      // Canopy
      const cm = new THREE.Matrix4();
      cm.makeTranslation(x, h + trunkHeight + canopyHeight * 0.4, z);
      const cScale = new THREE.Matrix4().makeScale(canopyRadius, canopyHeight, canopyRadius);
      cm.multiply(cScale);
      canopies.push(cm);

      colors.push(new THREE.Color(greenPalette[Math.floor(rand() * greenPalette.length)]));
      placed++;
    }

    return { trunkMatrices: trunks, canopyMatrices: canopies, canopyColors: colors };
  }, []);

  const setTrunkRef = (mesh: THREE.InstancedMesh | null) => {
    if (!mesh) return;
    trunkMatrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.instanceMatrix.needsUpdate = true;
  };

  const setCanopyRef = (mesh: THREE.InstancedMesh | null) => {
    if (!mesh) return;
    canopyMatrices.forEach((m, i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, canopyColors[i]);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };

  return (
    <group>
      {/* Trunks */}
      <instancedMesh
        ref={setTrunkRef}
        args={[undefined, undefined, trunkMatrices.length]}
        castShadow
      >
        <cylinderGeometry args={[1, 1, 1, 6]} />
        <meshStandardMaterial color="#5a3a1a" roughness={0.9} />
      </instancedMesh>

      {/* Canopies */}
      <instancedMesh
        ref={setCanopyRef}
        args={[undefined, undefined, canopyMatrices.length]}
        castShadow
      >
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial roughness={0.8} metalness={0} />
      </instancedMesh>
    </group>
  );
}
