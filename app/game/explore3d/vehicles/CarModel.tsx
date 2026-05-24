/**
 * Procedural car model.
 * Renders a stylized car body, wheels, and details.
 * Color and dimensions come from the VehicleSpec.
 */

'use client';

import { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { CarPhysics, VehicleSpec } from '../engine/types';

interface CarModelProps {
  spec: VehicleSpec;
  steerAngle: number;
  speed: number;
}

export default function CarModel({ spec, steerAngle, speed }: CarModelProps) {
  const wheelFLRef = useRef<THREE.Group>(null);
  const wheelFRRef = useRef<THREE.Group>(null);
  const wheelBLRef = useRef<THREE.Mesh>(null);
  const wheelBRRef = useRef<THREE.Mesh>(null);
  const wheelRotation = useRef(0);

  const physics = spec.physics as CarPhysics;
  const [bodyL, bodyH, bodyW] = physics.bodySize;
  const wheelRadius = bodyH * 0.35;
  const wheelWidth = 0.3;

  // Animate wheel spin based on speed
  useFrame((_, delta) => {
    wheelRotation.current += (speed / wheelRadius) * delta;
    const rot = wheelRotation.current;

    // Front wheels steer
    if (wheelFLRef.current) {
      wheelFLRef.current.rotation.y = steerAngle;
      const wheelMesh = wheelFLRef.current.children[0] as THREE.Mesh;
      if (wheelMesh) wheelMesh.rotation.x = rot;
    }
    if (wheelFRRef.current) {
      wheelFRRef.current.rotation.y = steerAngle;
      const wheelMesh = wheelFRRef.current.children[0] as THREE.Mesh;
      if (wheelMesh) wheelMesh.rotation.x = rot;
    }
    // Rear wheels just spin
    if (wheelBLRef.current) wheelBLRef.current.rotation.x = rot;
    if (wheelBRRef.current) wheelBRRef.current.rotation.x = rot;
  });

  const halfL = bodyL / 2;
  const halfW = bodyW / 2;
  const wheelY = wheelRadius;
  const frontAxle = halfL * 0.6;
  const rearAxle = -halfL * 0.55;
  const axleWidth = halfW + 0.1;

  return (
    <group>
      {/* Main body */}
      <mesh position={[0, bodyH * 0.5 + wheelRadius, 0]} castShadow>
        <boxGeometry args={[bodyW, bodyH * 0.5, bodyL]} />
        <meshStandardMaterial color={spec.color} roughness={0.3} metalness={0.6} />
      </mesh>

      {/* Cabin / roof */}
      <mesh position={[0, bodyH * 0.85 + wheelRadius, -bodyL * 0.05]} castShadow>
        <boxGeometry args={[bodyW * 0.85, bodyH * 0.4, bodyL * 0.5]} />
        <meshStandardMaterial color={spec.color} roughness={0.3} metalness={0.6} />
      </mesh>

      {/* Windshield */}
      <mesh position={[0, bodyH * 0.8 + wheelRadius, bodyL * 0.18]} rotation={[0.3, 0, 0]} castShadow>
        <planeGeometry args={[bodyW * 0.8, bodyH * 0.35]} />
        <meshStandardMaterial color="#88ccff" roughness={0.1} metalness={0.8} transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>

      {/* Rear window */}
      <mesh position={[0, bodyH * 0.8 + wheelRadius, -bodyL * 0.27]} rotation={[-0.3, Math.PI, 0]} castShadow>
        <planeGeometry args={[bodyW * 0.75, bodyH * 0.3]} />
        <meshStandardMaterial color="#88ccff" roughness={0.1} metalness={0.8} transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>

      {/* Headlights */}
      <mesh position={[bodyW * 0.35, bodyH * 0.4 + wheelRadius, halfL]}>
        <sphereGeometry args={[0.2, 8, 8]} />
        <meshStandardMaterial color="#ffffcc" emissive="#ffffaa" emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[-bodyW * 0.35, bodyH * 0.4 + wheelRadius, halfL]}>
        <sphereGeometry args={[0.2, 8, 8]} />
        <meshStandardMaterial color="#ffffcc" emissive="#ffffaa" emissiveIntensity={0.8} />
      </mesh>

      {/* Tail lights */}
      <mesh position={[bodyW * 0.35, bodyH * 0.4 + wheelRadius, -halfL]}>
        <sphereGeometry args={[0.18, 8, 8]} />
        <meshStandardMaterial color="#ff2222" emissive="#ff0000" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[-bodyW * 0.35, bodyH * 0.4 + wheelRadius, -halfL]}>
        <sphereGeometry args={[0.18, 8, 8]} />
        <meshStandardMaterial color="#ff2222" emissive="#ff0000" emissiveIntensity={0.6} />
      </mesh>

      {/* Wheels – front left */}
      <group ref={wheelFLRef} position={[-axleWidth, wheelY, frontAxle]}>
        <mesh castShadow>
          <cylinderGeometry args={[wheelRadius, wheelRadius, wheelWidth, 16]} />
          <meshStandardMaterial color="#222222" roughness={0.8} />
        </mesh>
        {/* Hub */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[wheelRadius * 0.5, wheelRadius * 0.5, wheelWidth + 0.05, 8]} />
          <meshStandardMaterial color="#888888" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>

      {/* Front right */}
      <group ref={wheelFRRef} position={[axleWidth, wheelY, frontAxle]}>
        <mesh castShadow>
          <cylinderGeometry args={[wheelRadius, wheelRadius, wheelWidth, 16]} />
          <meshStandardMaterial color="#222222" roughness={0.8} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[wheelRadius * 0.5, wheelRadius * 0.5, wheelWidth + 0.05, 8]} />
          <meshStandardMaterial color="#888888" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>

      {/* Rear left */}
      <mesh ref={wheelBLRef} position={[-axleWidth, wheelY, rearAxle]} castShadow>
        <cylinderGeometry args={[wheelRadius, wheelRadius, wheelWidth, 16]} />
        <meshStandardMaterial color="#222222" roughness={0.8} />
      </mesh>

      {/* Rear right */}
      <mesh ref={wheelBRRef} position={[axleWidth, wheelY, rearAxle]} castShadow>
        <cylinderGeometry args={[wheelRadius, wheelRadius, wheelWidth, 16]} />
        <meshStandardMaterial color="#222222" roughness={0.8} />
      </mesh>
    </group>
  );
}
