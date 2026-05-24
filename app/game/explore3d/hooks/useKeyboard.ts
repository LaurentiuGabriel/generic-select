/**
 * Keyboard input hook.
 * Tracks pressed keys and maps them to game InputState.
 * Supports WASD, arrows, and additional controls for airplanes.
 */

'use client';

import { useEffect, useRef, useCallback } from 'react';
import { InputState } from '../engine/types';

const defaultInput: InputState = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  pitchUp: false,
  pitchDown: false,
  throttleUp: false,
  throttleDown: false,
  brake: false,
  zoomIn: false,
  zoomOut: false,
  cameraToggle: false,
};

/**
 * Maps physical keys to InputState fields.
 * Multiple keys can map to the same action.
 */
const KEY_MAP: Record<string, keyof InputState> = {
  // Forward
  KeyW: 'forward',
  ArrowUp: 'forward',
  // Backward
  KeyS: 'backward',
  ArrowDown: 'backward',
  // Left
  KeyA: 'left',
  ArrowLeft: 'left',
  // Right
  KeyD: 'right',
  ArrowRight: 'right',
  // Airplane pitch
  KeyQ: 'pitchUp',
  KeyE: 'pitchDown',
  // Throttle
  ShiftLeft: 'throttleUp',
  ShiftRight: 'throttleUp',
  ControlLeft: 'throttleDown',
  ControlRight: 'throttleDown',
  // Brake
  Space: 'brake',
  // Camera
  Equal: 'zoomIn',     // + key
  Minus: 'zoomOut',    // - key
  KeyC: 'cameraToggle',
};

export function useKeyboard() {
  const inputRef = useRef<InputState>({ ...defaultInput });

  const handleKey = useCallback((e: KeyboardEvent, pressed: boolean) => {
    const action = KEY_MAP[e.code];
    if (action) {
      e.preventDefault();
      inputRef.current = { ...inputRef.current, [action]: pressed };
    }
  }, []);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => handleKey(e, true);
    const onUp = (e: KeyboardEvent) => handleKey(e, false);

    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);

    // Reset on blur (prevent stuck keys when window loses focus)
    const onBlur = () => {
      inputRef.current = { ...defaultInput };
    };
    window.addEventListener('blur', onBlur);

    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [handleKey]);

  return inputRef;
}
