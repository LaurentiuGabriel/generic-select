/**
 * Lightweight game state store using React context + useReducer.
 * Manages game phase, selected vehicle, and runtime telemetry.
 */

'use client';

import { createContext, useContext, useReducer, type Dispatch } from 'react';
import { GamePhase, VehicleSpec } from '../engine/types';

// ── State shape ─────────────────────────────────────────────────────

export interface StoreState {
  phase: GamePhase;
  selectedVehicle: VehicleSpec | null;
  speed: number;
  altitude: number;
  heading: number;
  fps: number;
}

const initialState: StoreState = {
  phase: 'menu',
  selectedVehicle: null,
  speed: 0,
  altitude: 0,
  heading: 0,
  fps: 60,
};

// ── Actions ─────────────────────────────────────────────────────────

type Action =
  | { type: 'SET_PHASE'; phase: GamePhase }
  | { type: 'SELECT_VEHICLE'; vehicle: VehicleSpec }
  | { type: 'UPDATE_TELEMETRY'; speed: number; altitude: number; heading: number }
  | { type: 'UPDATE_FPS'; fps: number }
  | { type: 'RESET' };

function reducer(state: StoreState, action: Action): StoreState {
  switch (action.type) {
    case 'SET_PHASE':
      return { ...state, phase: action.phase };
    case 'SELECT_VEHICLE':
      return { ...state, selectedVehicle: action.vehicle };
    case 'UPDATE_TELEMETRY':
      return {
        ...state,
        speed: action.speed,
        altitude: action.altitude,
        heading: action.heading,
      };
    case 'UPDATE_FPS':
      return { ...state, fps: action.fps };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

// ── Context ─────────────────────────────────────────────────────────

export const GameStoreContext = createContext<{
  state: StoreState;
  dispatch: Dispatch<Action>;
}>({
  state: initialState,
  dispatch: () => {},
});

export function useGameStore() {
  return useContext(GameStoreContext);
}

export function useGameReducer() {
  return useReducer(reducer, initialState);
}
