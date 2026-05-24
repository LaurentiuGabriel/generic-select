/**
 * Core type definitions for the 3D exploration game.
 * Defines vehicle specs, game state, and control mappings.
 */

import * as THREE from 'three';

// ── Vehicle Definitions ──────────────────────────────────────────────

export type VehicleCategory = 'car' | 'airplane';

export interface VehicleSpec {
  id: string;
  name: string;
  category: VehicleCategory;
  description: string;
  /** Top speed in world units/second */
  maxSpeed: number;
  /** Acceleration force */
  acceleration: number;
  /** Braking / deceleration force */
  braking: number;
  /** Turning rate (radians/second for cars, degrees/second for planes) */
  turnRate: number;
  /** Visual color for the procedural model */
  color: string;
  /** Additional physics properties */
  physics: CarPhysics | AirplanePhysics;
}

export interface CarPhysics {
  type: 'car';
  friction: number;
  /** Max steering angle in radians */
  maxSteerAngle: number;
  /** Wheelbase length for Ackermann-like steering */
  wheelbase: number;
  /** Body dimensions [length, height, width] */
  bodySize: [number, number, number];
}

export interface AirplanePhysics {
  type: 'airplane';
  /** Lift coefficient – how easily it gains altitude */
  liftFactor: number;
  /** Pitch rate in rad/s */
  pitchRate: number;
  /** Roll rate in rad/s */
  rollRate: number;
  /** Yaw rate in rad/s */
  yawRate: number;
  /** Minimum speed to maintain flight */
  stallSpeed: number;
  /** Wingspan for visual */
  wingspan: number;
  /** Fuselage length for visual */
  fuselageLength: number;
}

// ── Game State ──────────────────────────────────────────────────────

export type GamePhase = 'menu' | 'playing' | 'paused';

export interface GameState {
  phase: GamePhase;
  selectedVehicle: VehicleSpec | null;
  speed: number;
  altitude: number;
  position: THREE.Vector3;
  rotation: THREE.Euler;
  /** Elapsed game time in seconds */
  elapsedTime: number;
}

// ── Input State ─────────────────────────────────────────────────────

export interface InputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  /** Airplane pitch up */
  pitchUp: boolean;
  /** Airplane pitch down */
  pitchDown: boolean;
  /** Throttle up (airplane) */
  throttleUp: boolean;
  /** Throttle down (airplane) */
  throttleDown: boolean;
  /** Brake (car) / air brake (airplane) */
  brake: boolean;
  /** Camera zoom in */
  zoomIn: boolean;
  /** Camera zoom out */
  zoomOut: boolean;
  /** Toggle camera mode */
  cameraToggle: boolean;
}

// ── Camera ──────────────────────────────────────────────────────────

export type CameraMode = 'third-person' | 'cockpit';

export interface CameraConfig {
  mode: CameraMode;
  distance: number;
  height: number;
  lookAheadDistance: number;
  smoothing: number;
  minDistance: number;
  maxDistance: number;
}
