/**
 * Procedural airplane model.
 * Renders a stylized airplane with fuselage, wings, tail, and optional propeller.
 * Dimensions derived from VehicleSpec.
 */

'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AirplanePhysics, VehicleSpec } from '../engine/types';

interface AirplaneModelProps {
  spec: VehicleSpec;
  throttle: number;
}

export default function AirplaneModel({ spec, throttle }: AirplaneModelProps) {
  const propellerRef = useRef<THREE.Mesh>(null);

  const physics = spec.physics as AirplanePhysics;
  const { wingspan, fuselageLength } = physics;
  const fuselageRadius = fuselageLength * 0.06;
  const isJet = spec.id !== 'propeller';

  // Spin propeller based on throttle
  useFrame((_, delta) => {
    if (propellerRef.current) {
      propellerRef.current.rotation.z += throttle * 40 * delta;
    }
  });

  return (
    <group>
      {/* Fuselage */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[fuselageRadius, fuselageRadius * 0.7, fuselageLength, 12]} />
        <meshStandardMaterial color={spec.color} roughness={0.3} metalness={0.5} />
      </mesh>

      {/* Nose cone */}
      <mesh position={[0, 0, fuselageLength / 2]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <coneGeometry args={[fuselageRadius * 0.7, fuselageLength * 0.15, 12]} />
        <meshStandardMaterial color={spec.color} roughness={0.3} metalness={0.5} />
      </mesh>

      {/* Cockpit canopy */}
      <mesh position={[0, fuselageRadius * 0.7, fuselageLength * 0.2]} castShadow>
        <sphereGeometry args={[fuselageRadius * 0.8, 8, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#88ccff" roughness={0.1} metalness={0.5} transparent opacity={0.5} />
      </mesh>

      {/* Main wings */}
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[wingspan, 0.15, fuselageLength * 0.15]} />
        <meshStandardMaterial color={spec.color} roughness={0.4} metalness={0.4} />
      </mesh>

      {/* Wing tips */}
      <mesh position={[wingspan / 2, 0.3, 0]} castShadow>
        <boxGeometry args={[0.15, 0.6, fuselageLength * 0.08]} />
        <meshStandardMaterial color={spec.color} roughness={0.4} metalness={0.4} />
      </mesh>
      <mesh position={[-wingspan / 2, 0.3, 0]} castShadow>
        <boxGeometry args={[0.15, 0.6, fuselageLength * 0.08]} />
        <meshStandardMaterial color={spec.color} roughness={0.4} metalness={0.4} />
      </mesh>

      {/* Horizontal stabilizer (tail wings) */}
      <mesh position={[0, 0, -fuselageLength * 0.42]} castShadow>
        <boxGeometry args={[wingspan * 0.35, 0.1, fuselageLength * 0.08]} />
        <meshStandardMaterial color={spec.color} roughness={0.4} metalness={0.4} />
      </mesh>

      {/* Vertical stabilizer (tail fin) */}
      <mesh position={[0, fuselageRadius * 1.5, -fuselageLength * 0.42]} castShadow>
        <boxGeometry args={[0.1, fuselageRadius * 3, fuselageLength * 0.1]} />
        <meshStandardMaterial color={spec.color} roughness={0.4} metalness={0.4} />
      </mesh>

      {/* Engine(s) */}
      {isJet ? (
        <>
          {/* Jet engines under wings */}
          <mesh position={[wingspan * 0.25, -fuselageRadius * 0.8, fuselageLength * 0.05]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[fuselageRadius * 0.5, fuselageRadius * 0.6, fuselageLength * 0.15, 8]} />
            <meshStandardMaterial color="#555555" roughness={0.5} metalness={0.7} />
          </mesh>
          <mesh position={[-wingspan * 0.25, -fuselageRadius * 0.8, fuselageLength * 0.05]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[fuselageRadius * 0.5, fuselageRadius * 0.6, fuselageLength * 0.15, 8]} />
            <meshStandardMaterial color="#555555" roughness={0.5} metalness={0.7} />
          </mesh>

          {/* Exhaust glow */}
          <mesh position={[wingspan * 0.25, -fuselageRadius * 0.8, -fuselageLength * 0.03]}>
            <circleGeometry args={[fuselageRadius * 0.4, 8]} />
            <meshStandardMaterial
              color="#ff6600"
              emissive="#ff4400"
              emissiveIntensity={throttle * 2}
              transparent
              opacity={0.3 + throttle * 0.5}
            />
          </mesh>
          <mesh position={[-wingspan * 0.25, -fuselageRadius * 0.8, -fuselageLength * 0.03]}>
            <circleGeometry args={[fuselageRadius * 0.4, 8]} />
            <meshStandardMaterial
              color="#ff6600"
              emissive="#ff4400"
              emissiveIntensity={throttle * 2}
              transparent
              opacity={0.3 + throttle * 0.5}
            />
          </mesh>
        </>
      ) : (
        <>
          {/* Propeller plane – front propeller */}
          <mesh
            ref={propellerRef}
            position={[0, 0, fuselageLength / 2 + fuselageLength * 0.08]}
            castShadow
          >
            <boxGeometry args={[wingspan * 0.25, 0.15, 0.05]} />
            <meshStandardMaterial color="#333333" roughness={0.5} metalness={0.5} />
          </mesh>

          {/* Propeller hub */}
          <mesh position={[0, 0, fuselageLength / 2 + fuselageLength * 0.07]}>
            <sphereGeometry args={[fuselageRadius * 0.3, 8, 8]} />
            <meshStandardMaterial color="#444444" roughness={0.4} metalness={0.6} />
          </mesh>
        </>
      )}

      {/* Landing gear struts */}
      <mesh position={[0, -fuselageRadius - 0.5, fuselageLength * 0.15]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 1, 6]} />
        <meshStandardMaterial color="#444444" metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh position={[fuselageRadius * 0.8, -fuselageRadius - 0.5, -fuselageLength * 0.15]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 1, 6]} />
        <meshStandardMaterial color="#444444" metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh position={[-fuselageRadius * 0.8, -fuselageRadius - 0.5, -fuselageLength * 0.15]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 1, 6]} />
        <meshStandardMaterial color="#444444" metalness={0.7} roughness={0.4} />
      </mesh>

      {/* Wheels */}
      {[
        [0, -fuselageRadius - 1, fuselageLength * 0.15],
        [fuselageRadius * 0.8, -fuselageRadius - 1, -fuselageLength * 0.15],
        [-fuselageRadius * 0.8, -fuselageRadius - 1, -fuselageLength * 0.15],
      ].map((pos, i) => (
        <mesh key={`wheel-${i}`} position={pos as [number, number, number]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.2, 0.2, 0.15, 8]} />
          <meshStandardMaterial color="#222222" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}
