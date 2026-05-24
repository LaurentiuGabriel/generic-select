/**
 * Ocean / water surface.
 * A large plane with animated, semi-transparent water material.
 * Positioned at WATER_LEVEL.
 */

'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WORLD_SIZE, WATER_LEVEL } from '../engine/constants';

export default function Water() {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  // Custom water shader for animated waves
  const uniforms = useRef({
    uTime: { value: 0 },
    uColor: { value: new THREE.Color('#1a6fa0') },
    uDeepColor: { value: new THREE.Color('#0a3a5c') },
  });

  useFrame((_, delta) => {
    if (uniforms.current) {
      uniforms.current.uTime.value += delta;
    }
  });

  const vertexShader = `
    uniform float uTime;
    varying vec2 vUv;
    varying float vElevation;
    
    void main() {
      vUv = uv;
      vec3 pos = position;
      
      // Multi-octave wave animation
      float wave1 = sin(pos.x * 0.02 + uTime * 0.5) * cos(pos.z * 0.015 + uTime * 0.3) * 1.5;
      float wave2 = sin(pos.x * 0.05 + uTime * 0.8) * cos(pos.z * 0.04 + uTime * 0.6) * 0.5;
      float wave3 = sin(pos.x * 0.1 + uTime * 1.2) * 0.2;
      
      pos.y += wave1 + wave2 + wave3;
      vElevation = wave1 + wave2 + wave3;
      
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `;

  const fragmentShader = `
    uniform vec3 uColor;
    uniform vec3 uDeepColor;
    uniform float uTime;
    varying vec2 vUv;
    varying float vElevation;
    
    void main() {
      // Mix between deep and surface color based on wave height
      float mixFactor = (vElevation + 2.0) / 4.0;
      vec3 color = mix(uDeepColor, uColor, clamp(mixFactor, 0.0, 1.0));
      
      // Specular highlight approximation
      float spec = pow(max(0.0, vElevation / 2.0), 3.0) * 0.3;
      color += vec3(spec);
      
      // Foam on crests
      float foam = smoothstep(0.8, 1.5, vElevation) * 0.4;
      color = mix(color, vec3(0.9, 0.95, 1.0), foam);
      
      gl_FragColor = vec4(color, 0.85);
    }
  `;

  return (
    <mesh
      ref={meshRef}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, WATER_LEVEL, 0]}
      receiveShadow
    >
      <planeGeometry args={[WORLD_SIZE * 4, WORLD_SIZE * 4, 128, 128]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms.current}
        transparent
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}
