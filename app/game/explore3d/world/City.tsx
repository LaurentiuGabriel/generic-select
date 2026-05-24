/**
 * Procedural city generator.
 * Creates a grid of city blocks with roads, buildings, and traffic elements.
 * Uses instanced meshes for performance.
 */

'use client';

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  CITY_BLOCKS,
  BLOCK_SIZE,
  ROAD_WIDTH,
  BUILDING_MIN_HEIGHT,
  BUILDING_MAX_HEIGHT,
} from '../engine/constants';

/** Seeded pseudo-random for deterministic city layout */
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

interface BuildingData {
  position: [number, number, number];
  scale: [number, number, number];
  color: THREE.Color;
}

export default function City() {
  const buildingsRef = useRef<THREE.InstancedMesh>(null);

  const { buildings, roadPositions } = useMemo(() => {
    const rand = seededRandom(12345);
    const blds: BuildingData[] = [];
    const roads: { position: [number, number, number]; size: [number, number]; rotation: number }[] = [];

    const totalSize = CITY_BLOCKS * BLOCK_SIZE;
    const offset = totalSize / 2;

    // Building color palette
    const palette = [
      '#c8c8c8', '#a0a0a0', '#d4d0c8', '#b8b4a8',
      '#8899aa', '#7a8899', '#9ca8b4', '#e0ddd4',
      '#d0c8b8', '#606870', '#505860', '#bbb8b0',
    ];

    for (let bx = 0; bx < CITY_BLOCKS; bx++) {
      for (let bz = 0; bz < CITY_BLOCKS; bz++) {
        const blockX = bx * BLOCK_SIZE - offset + BLOCK_SIZE / 2;
        const blockZ = bz * BLOCK_SIZE - offset + BLOCK_SIZE / 2;
        const halfBlock = (BLOCK_SIZE - ROAD_WIDTH) / 2;

        // Place 1-4 buildings per block
        const numBuildings = Math.floor(rand() * 3) + 1;
        for (let i = 0; i < numBuildings; i++) {
          const bw = 6 + rand() * (halfBlock - 8);
          const bd = 6 + rand() * (halfBlock - 8);
          const bh = BUILDING_MIN_HEIGHT + rand() * (BUILDING_MAX_HEIGHT - BUILDING_MIN_HEIGHT);

          // Taller buildings near center
          const distFromCenter = Math.sqrt(blockX * blockX + blockZ * blockZ);
          const centerBonus = Math.max(0, 1 - distFromCenter / (totalSize / 2));
          const finalHeight = bh * (0.5 + centerBonus * 1.5);

          const ox = (rand() - 0.5) * (halfBlock - bw) * 0.8;
          const oz = (rand() - 0.5) * (halfBlock - bd) * 0.8;

          blds.push({
            position: [blockX + ox, finalHeight / 2, blockZ + oz],
            scale: [bw, finalHeight, bd],
            color: new THREE.Color(palette[Math.floor(rand() * palette.length)]),
          });
        }
      }
    }

    // Roads along the grid
    for (let i = 0; i <= CITY_BLOCKS; i++) {
      const pos = i * BLOCK_SIZE - offset;
      // Horizontal road
      roads.push({
        position: [0, 0.02, pos],
        size: [totalSize + ROAD_WIDTH, ROAD_WIDTH],
        rotation: 0,
      });
      // Vertical road
      roads.push({
        position: [pos, 0.02, 0],
        size: [ROAD_WIDTH, totalSize + ROAD_WIDTH],
        rotation: 0,
      });
    }

    return { buildings: blds, roadPositions: roads };
  }, []);

  // Set up instanced mesh transforms
  const instanceData = useMemo(() => {
    const count = buildings.length;
    const matrix = new THREE.Matrix4();
    const matrices: THREE.Matrix4[] = [];
    const colors: THREE.Color[] = [];

    buildings.forEach((b) => {
      matrix.identity();
      matrix.makeScale(b.scale[0], b.scale[1], b.scale[2]);
      matrix.setPosition(b.position[0], b.position[1], b.position[2]);
      matrices.push(matrix.clone());
      colors.push(b.color);
    });

    return { count, matrices, colors };
  }, [buildings]);

  // Apply instance transforms after mount
  const setInstanceRef = (mesh: THREE.InstancedMesh | null) => {
    if (!mesh) return;
    instanceData.matrices.forEach((m, i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, instanceData.colors[i]);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };

  return (
    <group>
      {/* Buildings – instanced mesh for performance */}
      <instancedMesh
        ref={(mesh) => {
          setInstanceRef(mesh);
          (buildingsRef as React.MutableRefObject<THREE.InstancedMesh | null>).current = mesh;
        }}
        args={[undefined, undefined, instanceData.count]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.7} metalness={0.1} />
      </instancedMesh>

      {/* Roads */}
      {roadPositions.map((road, i) => (
        <mesh key={`road-${i}`} position={road.position} receiveShadow>
          <planeGeometry args={[road.size[0], road.size[1]]} />
          <meshStandardMaterial color="#3a3a3a" roughness={0.95} metalness={0.0} />
        </mesh>
      ))}

      {/* Road surface needs rotation to lie flat */}
      {/* Fix road planes to be horizontal */}
      <group rotation={[-Math.PI / 2, 0, 0]}>
        {/* Invisible – roads are rendered above */}
      </group>

      {/* Ground plane for city area */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[CITY_BLOCKS * BLOCK_SIZE + ROAD_WIDTH * 2, CITY_BLOCKS * BLOCK_SIZE + ROAD_WIDTH * 2]} />
        <meshStandardMaterial color="#4a5a3a" roughness={1} metalness={0} />
      </mesh>

      {/* Sidewalks / curbs along roads */}
      {roadPositions.map((road, i) => (
        <mesh
          key={`curb-${i}`}
          position={[road.position[0], 0.08, road.position[2]]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[road.size[0], road.size[1] + 2]} />
          <meshStandardMaterial color="#606060" roughness={0.9} metalness={0} />
        </mesh>
      ))}

      {/* Traffic lights at some intersections */}
      <TrafficLights />
    </group>
  );
}

/**
 * Simple traffic light posts at key intersections.
 */
function TrafficLights() {
  const positions = useMemo(() => {
    const totalSize = CITY_BLOCKS * BLOCK_SIZE;
    const offset = totalSize / 2;
    const result: [number, number, number][] = [];

    // Place at every 3rd intersection
    for (let i = 0; i <= CITY_BLOCKS; i += 3) {
      for (let j = 0; j <= CITY_BLOCKS; j += 3) {
        const x = i * BLOCK_SIZE - offset;
        const z = j * BLOCK_SIZE - offset;
        result.push([x + ROAD_WIDTH / 2 + 1, 0, z + ROAD_WIDTH / 2 + 1]);
      }
    }
    return result;
  }, []);

  return (
    <>
      {positions.map((pos, i) => (
        <group key={`tl-${i}`} position={pos}>
          {/* Pole */}
          <mesh position={[0, 3, 0]} castShadow>
            <cylinderGeometry args={[0.15, 0.15, 6, 8]} />
            <meshStandardMaterial color="#333333" metalness={0.5} roughness={0.5} />
          </mesh>
          {/* Light housing */}
          <mesh position={[0, 5.5, 0]} castShadow>
            <boxGeometry args={[0.6, 1.5, 0.6]} />
            <meshStandardMaterial color="#222222" metalness={0.3} roughness={0.7} />
          </mesh>
          {/* Red light */}
          <mesh position={[0.31, 6, 0]}>
            <sphereGeometry args={[0.15, 8, 8]} />
            <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={0.5} />
          </mesh>
          {/* Yellow light */}
          <mesh position={[0.31, 5.5, 0]}>
            <sphereGeometry args={[0.15, 8, 8]} />
            <meshStandardMaterial color="#ffcc00" emissive="#ffcc00" emissiveIntensity={0.3} />
          </mesh>
          {/* Green light */}
          <mesh position={[0.31, 5, 0]}>
            <sphereGeometry args={[0.15, 8, 8]} />
            <meshStandardMaterial color="#00ff00" emissive="#00ff00" emissiveIntensity={0.5} />
          </mesh>
        </group>
      ))}
    </>
  );
}
