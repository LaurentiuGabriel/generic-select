/**
 * GameCanvas – wraps the R3F Canvas with proper configuration.
 * Handles WebGL renderer setup, pixel ratio, and performance settings.
 */

'use client';

import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { VehicleSpec, InputState } from '../engine/types';
import GameScene from './GameScene';

interface GameCanvasProps {
  vehicle: VehicleSpec;
  inputRef: React.RefObject<InputState>;
}

function LoadingFallback() {
  return (
    <mesh>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="#444" wireframe />
    </mesh>
  );
}

export default function GameCanvas({ vehicle, inputRef }: GameCanvasProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]} // Limit pixel ratio for performance
      camera={{
        fov: 65,
        near: 0.5,
        far: 5000,
        position: [0, 10, -20],
      }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        stencil: false,
      }}
      style={{ width: '100%', height: '100%' }}
      onCreated={({ gl }) => {
        gl.toneMapping = 2; // ACESFilmic = 2
        gl.toneMappingExposure = 1.0;
        gl.shadowMap.enabled = true;
        gl.shadowMap.type = 2; // PCFSoftShadowMap = 2
      }}
    >
      <Suspense fallback={<LoadingFallback />}>
        <GameScene vehicle={vehicle} inputRef={inputRef} />
      </Suspense>
    </Canvas>
  );
}
