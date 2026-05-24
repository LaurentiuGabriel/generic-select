/**
 * Third-person follow camera.
 * Smoothly follows the vehicle with configurable distance, height, and zoom.
 * Supports zoom in/out via keyboard.
 */

'use client';

import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { InputState } from '../engine/types';
import {
  DEFAULT_CAMERA_DISTANCE,
  DEFAULT_CAMERA_HEIGHT,
  MIN_CAMERA_DISTANCE,
  MAX_CAMERA_DISTANCE,
  CAMERA_SMOOTHING,
} from '../engine/constants';

interface FollowCameraProps {
  targetRef: React.RefObject<THREE.Object3D | null>;
  inputRef: React.RefObject<InputState>;
  isAirplane: boolean;
}

export default function FollowCamera({ targetRef, inputRef, isAirplane }: FollowCameraProps) {
  const { camera } = useThree();
  const distanceRef = useRef(isAirplane ? DEFAULT_CAMERA_DISTANCE * 2.5 : DEFAULT_CAMERA_DISTANCE);
  const heightRef = useRef(isAirplane ? DEFAULT_CAMERA_HEIGHT * 2 : DEFAULT_CAMERA_HEIGHT);
  const smoothedPos = useRef(new THREE.Vector3(0, 10, -20));
  const smoothedLookAt = useRef(new THREE.Vector3());

  useFrame(() => {
    if (!targetRef.current || !inputRef.current) return;

    const target = targetRef.current;
    const input = inputRef.current;

    // Zoom controls
    if (input.zoomIn) {
      distanceRef.current = Math.max(MIN_CAMERA_DISTANCE, distanceRef.current - 0.3);
    }
    if (input.zoomOut) {
      distanceRef.current = Math.min(MAX_CAMERA_DISTANCE, distanceRef.current + 0.3);
    }

    const distance = distanceRef.current;
    const height = heightRef.current;

    // Get forward direction of the vehicle
    const forward = new THREE.Vector3(0, 0, 1);
    forward.applyQuaternion(target.quaternion);

    // Camera position: behind and above the vehicle
    const desiredPosition = new THREE.Vector3();
    desiredPosition.copy(target.position);
    desiredPosition.addScaledVector(forward, -distance); // behind
    desiredPosition.y += height;

    // For airplanes, offset camera more based on pitch
    if (isAirplane) {
      desiredPosition.y += Math.sin(-target.rotation.x) * distance * 0.3;
    }

    // Smooth interpolation
    smoothedPos.current.lerp(desiredPosition, CAMERA_SMOOTHING);
    camera.position.copy(smoothedPos.current);

    // Look-at point: slightly ahead of the vehicle
    const lookAtPoint = new THREE.Vector3();
    lookAtPoint.copy(target.position);
    lookAtPoint.addScaledVector(forward, distance * 0.3);

    smoothedLookAt.current.lerp(lookAtPoint, CAMERA_SMOOTHING * 1.5);
    camera.lookAt(smoothedLookAt.current);
  });

  return null;
}
