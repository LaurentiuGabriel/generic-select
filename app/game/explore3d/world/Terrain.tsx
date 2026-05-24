/**
 * Procedural terrain using simplex noise.
 * Generates a heightmap mesh with grass/earth coloring.
 * Flat region in the center for the city, hills on the periphery.
 */

'use client';

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { WORLD_SIZE, TERRAIN_RESOLUTION, TERRAIN_HEIGHT } from '../engine/constants';

// Simple 2D noise implementation for terrain generation
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createNoise2D(seed: number = 42) {
  const rand = seededRandom(seed);
  const perm = new Uint8Array(512);
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];

  const grad2 = [
    [1, 1], [-1, 1], [1, -1], [-1, -1],
    [1, 0], [-1, 0], [0, 1], [0, -1],
  ];

  function dot2(g: number[], x: number, y: number) {
    return g[0] * x + g[1] * y;
  }

  return function noise2D(x: number, y: number): number {
    const F2 = 0.5 * (Math.sqrt(3) - 1);
    const G2 = (3 - Math.sqrt(3)) / 6;
    const s = (x + y) * F2;
    const i = Math.floor(x + s);
    const j = Math.floor(y + s);
    const t = (i + j) * G2;
    const X0 = i - t;
    const Y0 = j - t;
    const x0 = x - X0;
    const y0 = y - Y0;

    let i1: number, j1: number;
    if (x0 > y0) { i1 = 1; j1 = 0; }
    else { i1 = 0; j1 = 1; }

    const x1 = x0 - i1 + G2;
    const y1 = y0 - j1 + G2;
    const x2 = x0 - 1 + 2 * G2;
    const y2 = y0 - 1 + 2 * G2;

    const ii = i & 255;
    const jj = j & 255;
    const gi0 = perm[ii + perm[jj]] % 8;
    const gi1 = perm[ii + i1 + perm[jj + j1]] % 8;
    const gi2 = perm[ii + 1 + perm[jj + 1]] % 8;

    let n0 = 0, n1 = 0, n2 = 0;
    let t0 = 0.5 - x0 * x0 - y0 * y0;
    if (t0 >= 0) { t0 *= t0; n0 = t0 * t0 * dot2(grad2[gi0], x0, y0); }
    let t1 = 0.5 - x1 * x1 - y1 * y1;
    if (t1 >= 0) { t1 *= t1; n1 = t1 * t1 * dot2(grad2[gi1], x1, y1); }
    let t2 = 0.5 - x2 * x2 - y2 * y2;
    if (t2 >= 0) { t2 *= t2; n2 = t2 * t2 * dot2(grad2[gi2], x2, y2); }

    return 70 * (n0 + n1 + n2);
  };
}

/**
 * Compute terrain height at a given (x, z) position.
 * Exported so other systems (vehicles, camera) can sample it.
 */
const noise = createNoise2D(42);

export function getTerrainHeight(x: number, z: number): number {
  // Flat zone in city center
  const distFromCenter = Math.sqrt(x * x + z * z);
  const cityRadius = 300;
  const transitionWidth = 150;

  // Noise-based height
  const nx = x / 600;
  const nz = z / 600;
  const raw =
    noise(nx, nz) * 1.0 +
    noise(nx * 2.1, nz * 2.1) * 0.5 +
    noise(nx * 4.3, nz * 4.3) * 0.25;
  const noiseHeight = raw * TERRAIN_HEIGHT;

  // Blend: flat in city, full height outside
  if (distFromCenter < cityRadius) return 0;
  const blend = Math.min(1, (distFromCenter - cityRadius) / transitionWidth);
  return noiseHeight * blend * blend; // ease-in
}

export default function Terrain() {
  const meshRef = useRef<THREE.Mesh>(null);

  const geometry = useMemo(() => {
    const size = WORLD_SIZE * 2;
    const segments = TERRAIN_RESOLUTION;
    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    geo.rotateX(-Math.PI / 2);

    const positions = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(positions.count * 3);
    const color = new THREE.Color();

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const z = positions.getZ(i);
      const h = getTerrainHeight(x, z);
      positions.setY(i, h);

      // Color by height: low=sand, mid=green, high=rock
      if (h < 1) {
        color.set('#7a9e6c'); // flat grass
      } else if (h < TERRAIN_HEIGHT * 0.3) {
        color.lerpColors(new THREE.Color('#7a9e6c'), new THREE.Color('#4a7c3f'), h / (TERRAIN_HEIGHT * 0.3));
      } else if (h < TERRAIN_HEIGHT * 0.7) {
        color.lerpColors(new THREE.Color('#4a7c3f'), new THREE.Color('#8b7d6b'), (h - TERRAIN_HEIGHT * 0.3) / (TERRAIN_HEIGHT * 0.4));
      } else {
        color.lerpColors(new THREE.Color('#8b7d6b'), new THREE.Color('#d4d0c8'), (h - TERRAIN_HEIGHT * 0.7) / (TERRAIN_HEIGHT * 0.3));
      }

      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <mesh ref={meshRef} geometry={geometry} receiveShadow>
      <meshStandardMaterial
        vertexColors
        roughness={0.9}
        metalness={0.0}
        flatShading={false}
      />
    </mesh>
  );
}
