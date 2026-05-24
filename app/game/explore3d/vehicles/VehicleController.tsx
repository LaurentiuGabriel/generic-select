/**
 * VehicleController – core physics simulation for both cars and airplanes.
 * Reads keyboard input, updates position/rotation, handles collision with terrain,
 * and dispatches telemetry to the game store.
 *
 * This is the heart of the gameplay loop.
 */

'use client';

import { useRef, useCallback } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { VehicleSpec, CarPhysics, AirplanePhysics, InputState } from '../engine/types';
import {
  GRAVITY,
  GROUND_LEVEL,
  MAX_ALTITUDE,
  WORLD_SIZE,
  BOUNDARY_MARGIN,
} from '../engine/constants';
import { getTerrainHeight } from '../world/Terrain';
import { useGameStore } from '../hooks/useGameStore';
import CarModel from './CarModel';
import AirplaneModel from './AirplaneModel';

interface VehicleControllerProps {
  spec: VehicleSpec;
  inputRef: React.RefObject<InputState>;
  cameraRef: React.RefObject<THREE.Object3D | null>;
}

export default function VehicleController({ spec, inputRef, cameraRef }: VehicleControllerProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { dispatch } = useGameStore();

  // Physics state (not React state – updated every frame)
  const physicsState = useRef({
    velocity: new THREE.Vector3(0, 0, 0),
    speed: 0,
    steerAngle: 0,
    throttle: 0,
    pitch: 0,    // airplane
    roll: 0,     // airplane
    yaw: 0,      // airplane heading
    altitude: 50, // airplane starting altitude
    isGrounded: true,
  });

  // Spawn position
  const hasSpawned = useRef(false);

  const isCar = spec.physics.type === 'car';

  /**
   * Apply world boundary forces – soft push-back at edges.
   */
  const applyBoundary = useCallback((pos: THREE.Vector3) => {
    const limit = WORLD_SIZE - BOUNDARY_MARGIN;
    const pushStrength = 2;

    if (pos.x > limit) pos.x -= (pos.x - limit) * pushStrength * 0.02;
    if (pos.x < -limit) pos.x -= (pos.x + limit) * pushStrength * 0.02;
    if (pos.z > limit) pos.z -= (pos.z - limit) * pushStrength * 0.02;
    if (pos.z < -limit) pos.z -= (pos.z + limit) * pushStrength * 0.02;
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current || !inputRef.current) return;
    const input = inputRef.current;
    const ps = physicsState.current;
    const dt = Math.min(delta, 0.05); // Cap delta to prevent physics explosion

    // Spawn once
    if (!hasSpawned.current) {
      hasSpawned.current = true;
      if (isCar) {
        groupRef.current.position.set(0, GROUND_LEVEL + 0.5, 10);
      } else {
        groupRef.current.position.set(0, 50, 10);
        ps.altitude = 50;
        ps.speed = (spec.physics as AirplanePhysics).stallSpeed * 1.5;
      }
    }

    if (isCar) {
      updateCar(groupRef.current, input, ps, spec, dt);
    } else {
      updateAirplane(groupRef.current, input, ps, spec, dt);
    }

    // Apply boundary forces
    applyBoundary(groupRef.current.position);

    // Update camera target
    if (cameraRef.current) {
      cameraRef.current.position.copy(groupRef.current.position);
      cameraRef.current.quaternion.copy(groupRef.current.quaternion);
    }

    // Dispatch telemetry (throttled to avoid excessive re-renders)
    const heading = THREE.MathUtils.radToDeg(groupRef.current.rotation.y) % 360;
    dispatch({
      type: 'UPDATE_TELEMETRY',
      speed: Math.abs(ps.speed),
      altitude: groupRef.current.position.y,
      heading: heading < 0 ? heading + 360 : heading,
    });
  });

  return (
    <group ref={groupRef}>
      {isCar ? (
        <CarModel spec={spec} steerAngle={physicsState.current.steerAngle} speed={physicsState.current.speed} />
      ) : (
        <AirplaneModel spec={spec} throttle={physicsState.current.throttle} />
      )}
    </group>
  );
}

// ── Car Physics ─────────────────────────────────────────────────────

function updateCar(
  group: THREE.Group,
  input: InputState,
  ps: { velocity: THREE.Vector3; speed: number; steerAngle: number; throttle: number; isGrounded: boolean },
  spec: VehicleSpec,
  dt: number,
) {
  const physics = spec.physics as CarPhysics;

  // Acceleration / braking
  if (input.forward) {
    ps.speed += spec.acceleration * dt;
  } else if (input.backward) {
    ps.speed -= spec.acceleration * 0.6 * dt;
  } else {
    // Natural deceleration
    ps.speed *= 1 - (1 - physics.friction) * 3;
  }

  // Brake
  if (input.brake) {
    if (ps.speed > 0) ps.speed -= spec.braking * dt;
    else if (ps.speed < 0) ps.speed += spec.braking * dt;
    if (Math.abs(ps.speed) < 0.5) ps.speed = 0;
  }

  // Clamp speed
  ps.speed = THREE.MathUtils.clamp(ps.speed, -spec.maxSpeed * 0.3, spec.maxSpeed);

  // Steering
  const targetSteer = ((input.left ? 1 : 0) - (input.right ? 1 : 0)) * physics.maxSteerAngle;
  ps.steerAngle = THREE.MathUtils.lerp(ps.steerAngle, targetSteer, 0.15);

  // Apply steering (bicycle model)
  if (Math.abs(ps.speed) > 0.5) {
    const turnRadius = physics.wheelbase / Math.tan(Math.abs(ps.steerAngle) + 0.001);
    const angularVelocity = ps.speed / turnRadius;
    group.rotation.y += angularVelocity * Math.sign(ps.steerAngle) * dt;
  }

  // Move forward in local Z direction
  const forward = new THREE.Vector3(0, 0, 1);
  forward.applyQuaternion(group.quaternion);
  group.position.addScaledVector(forward, ps.speed * dt);

  // Terrain following
  const terrainY = getTerrainHeight(group.position.x, group.position.z);
  const targetY = Math.max(GROUND_LEVEL, terrainY) + 0.5;

  if (group.position.y < targetY) {
    group.position.y = targetY;
    ps.isGrounded = true;
  } else {
    // Simple gravity
    group.position.y -= GRAVITY * dt * 0.3;
    if (group.position.y < targetY) {
      group.position.y = targetY;
      ps.isGrounded = true;
    }
  }

  // Tilt car on slopes (approximate)
  const sampleDist = 2;
  const frontH = getTerrainHeight(
    group.position.x + forward.x * sampleDist,
    group.position.z + forward.z * sampleDist,
  );
  const backH = getTerrainHeight(
    group.position.x - forward.x * sampleDist,
    group.position.z - forward.z * sampleDist,
  );
  const slopePitch = Math.atan2(frontH - backH, sampleDist * 2);
  group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, slopePitch, 0.1);
}

// ── Airplane Physics ────────────────────────────────────────────────

function updateAirplane(
  group: THREE.Group,
  input: InputState,
  ps: {
    velocity: THREE.Vector3;
    speed: number;
    steerAngle: number;
    throttle: number;
    pitch: number;
    roll: number;
    yaw: number;
    altitude: number;
    isGrounded: boolean;
  },
  spec: VehicleSpec,
  dt: number,
) {
  const physics = spec.physics as AirplanePhysics;

  // Throttle control
  if (input.forward || input.throttleUp) {
    ps.throttle = Math.min(1, ps.throttle + dt * 0.8);
  } else if (input.backward || input.throttleDown) {
    ps.throttle = Math.max(0, ps.throttle - dt * 0.8);
  }

  // Air brake
  if (input.brake) {
    ps.speed -= spec.braking * dt;
    ps.throttle = Math.max(0, ps.throttle - dt * 2);
  }

  // Acceleration from throttle
  ps.speed += (ps.throttle * spec.acceleration - 5) * dt; // 5 = drag constant
  ps.speed = THREE.MathUtils.clamp(ps.speed, 0, spec.maxSpeed);

  // Pitch control (Q = nose up, E = nose down, or Up/Down arrows secondary)
  if (input.pitchUp) {
    ps.pitch -= physics.pitchRate * dt;
  }
  if (input.pitchDown) {
    ps.pitch += physics.pitchRate * dt;
  }
  // Dampen pitch
  ps.pitch *= 0.97;

  // Roll / bank when turning
  if (input.left) {
    ps.roll += physics.rollRate * dt;
    ps.yaw += physics.yawRate * dt;
  }
  if (input.right) {
    ps.roll -= physics.rollRate * dt;
    ps.yaw -= physics.yawRate * dt;
  }
  // Dampen roll
  ps.roll *= 0.95;

  // Apply rotations
  group.rotation.y += ps.yaw * dt;
  ps.yaw *= 0.95; // dampen yaw

  // Set pitch and roll on the group
  group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, ps.pitch, 0.1);
  group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, ps.roll * 0.3, 0.1);

  // Lift – proportional to speed squared
  const lift = ps.speed * ps.speed * physics.liftFactor;
  const isFlying = ps.speed > physics.stallSpeed;

  // Forward movement in local space
  const forward = new THREE.Vector3(0, 0, 1);
  forward.applyQuaternion(group.quaternion);

  // Vertical component from pitch
  const verticalSpeed = isFlying
    ? lift - GRAVITY + Math.sin(-group.rotation.x) * ps.speed * 0.5
    : -GRAVITY;

  group.position.addScaledVector(forward, ps.speed * dt);
  group.position.y += verticalSpeed * dt;

  // Altitude limits
  const terrainY = getTerrainHeight(group.position.x, group.position.z);
  const minAltitude = Math.max(GROUND_LEVEL, terrainY) + 2;

  if (group.position.y < minAltitude) {
    group.position.y = minAltitude;
    // Bounce off ground slightly
    if (ps.speed > physics.stallSpeed * 0.5) {
      ps.pitch = Math.max(ps.pitch, -0.2);
    } else {
      ps.speed *= 0.9; // Slow down on ground contact
    }
  }

  if (group.position.y > MAX_ALTITUDE) {
    group.position.y = MAX_ALTITUDE;
  }

  ps.altitude = group.position.y;
}
