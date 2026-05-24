/**
 * Sky system with atmospheric skybox, sun, and clouds.
 * Uses @react-three/drei Sky for realistic atmospheric scattering.
 */

'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SUN_POSITION } from '../engine/constants';

/**
 * Procedural cloud layer using billboarded planes with noise textures.
 */
function Clouds() {
  const groupRef = useRef<THREE.Group>(null);

  const cloudData = useMemo(() => {
    const data: { position: [number, number, number]; scale: number; opacity: number }[] = [];
    const rand = (seed: number) => {
      let s = seed;
      return () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
      };
    };
    const r = rand(777);

    for (let i = 0; i < 60; i++) {
      data.push({
        position: [
          (r() - 0.5) * 3000,
          150 + r() * 200,
          (r() - 0.5) * 3000,
        ],
        scale: 30 + r() * 80,
        opacity: 0.15 + r() * 0.25,
      });
    }
    return data;
  }, []);

  // Slowly drift clouds
  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.position.x += delta * 2;
      if (groupRef.current.position.x > 500) {
        groupRef.current.position.x = -500;
      }
    }
  });

  return (
    <group ref={groupRef}>
      {cloudData.map((cloud, i) => (
        <mesh key={i} position={cloud.position}>
          <planeGeometry args={[cloud.scale, cloud.scale * 0.5]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={cloud.opacity}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Main sky component with gradient background, sun disk, and clouds.
 */
export default function Sky() {
  const skyRef = useRef<THREE.Mesh>(null);

  const vertexShader = `
    varying vec3 vWorldPosition;
    void main() {
      vec4 worldPosition = modelMatrix * vec4(position, 1.0);
      vWorldPosition = worldPosition.xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const fragmentShader = `
    uniform vec3 uSunPosition;
    varying vec3 vWorldPosition;
    
    void main() {
      vec3 dir = normalize(vWorldPosition);
      
      // Sky gradient
      float y = dir.y * 0.5 + 0.5;
      vec3 skyTop = vec3(0.25, 0.55, 0.95);
      vec3 skyBottom = vec3(0.7, 0.85, 1.0);
      vec3 horizon = vec3(0.85, 0.9, 0.95);
      
      vec3 sky = mix(horizon, skyTop, smoothstep(0.0, 0.5, y));
      sky = mix(vec3(0.9, 0.85, 0.8), sky, smoothstep(-0.05, 0.1, dir.y));
      
      // Sun disk
      vec3 sunDir = normalize(uSunPosition);
      float sunDot = dot(dir, sunDir);
      float sunDisk = smoothstep(0.9995, 0.9998, sunDot);
      vec3 sunColor = vec3(1.0, 0.95, 0.8);
      
      // Sun glow
      float sunGlow = pow(max(0.0, sunDot), 128.0) * 0.6;
      
      vec3 color = sky + sunColor * sunDisk + sunColor * sunGlow;
      
      gl_FragColor = vec4(color, 1.0);
    }
  `;

  const uniforms = useMemo(() => ({
    uSunPosition: { value: new THREE.Vector3(...SUN_POSITION).normalize() },
  }), []);

  return (
    <group>
      {/* Sky dome */}
      <mesh ref={skyRef} scale={[-1, 1, 1]}>
        <sphereGeometry args={[3000, 32, 32]} />
        <shaderMaterial
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Cloud layer */}
      <Clouds />
    </group>
  );
}
