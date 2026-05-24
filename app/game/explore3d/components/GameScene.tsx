/**
 * GameScene – the main 3D scene containing the world, vehicle, camera, and lighting.
 * This is the root R3F component rendered inside the Canvas.
 */

'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { VehicleSpec, InputState } from '../engine/types';
import {
  SUN_POSITION,
  SUN_INTENSITY,
  AMBIENT_INTENSITY,
  FOG_NEAR,
  FOG_FAR,
} from '../engine/constants';

// World components
import Terrain from '../world/Terrain';
import Water from '../world/Water';
import City from '../world/City';
import Sky from '../world/Sky';
import Trees from '../world/Trees';

// Vehicle & camera
import VehicleController from '../vehicles/VehicleController';
import FollowCamera from './FollowCamera';

interface GameSceneProps {
  vehicle: VehicleSpec;
  inputRef: React.RefObject<InputState>;
}

export default function GameScene({ vehicle, inputRef }: GameSceneProps) {
  // Shared target reference for camera tracking
  const vehicleTargetRef = useRef<THREE.Object3D>(new THREE.Object3D());
  const isAirplane = vehicle.physics.type === 'airplane';

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={AMBIENT_INTENSITY} color="#b8c8e0" />
      <directionalLight
        position={SUN_POSITION}
        intensity={SUN_INTENSITY}
        color="#fff5e0"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-200}
        shadow-camera-right={200}
        shadow-camera-top={200}
        shadow-camera-bottom={-200}
        shadow-camera-near={1}
        shadow-camera-far={1000}
        shadow-bias={-0.001}
      />
      {/* Fill light from opposite direction */}
      <directionalLight
        position={[-200, 100, -200]}
        intensity={0.3}
        color="#aaccff"
      />
      {/* Hemisphere light for ambient variation */}
      <hemisphereLight
        args={['#87ceeb', '#4a7c3f', 0.3]}
      />

      {/* Fog for depth / atmosphere */}
      <fog attach="fog" args={['#c8d8e8', FOG_NEAR, FOG_FAR]} />

      {/* Sky dome + clouds */}
      <Sky />

      {/* Terrain */}
      <Terrain />

      {/* Ocean */}
      <Water />

      {/* City */}
      <City />

      {/* Trees */}
      <Trees />

      {/* Vehicle */}
      <VehicleController
        spec={vehicle}
        inputRef={inputRef}
        cameraRef={vehicleTargetRef}
      />

      {/* Follow camera */}
      <FollowCamera
        targetRef={vehicleTargetRef}
        inputRef={inputRef}
        isAirplane={isAirplane}
      />
    </>
  );
}
