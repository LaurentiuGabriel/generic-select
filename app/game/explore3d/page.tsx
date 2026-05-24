/**
 * Explore3D – Main game page.
 *
 * Orchestrates the full game flow:
 * 1. Vehicle selection menu
 * 2. 3D gameplay with HUD
 * 3. Pause menu
 *
 * Uses dynamic imports for the heavy 3D canvas to enable code-splitting
 * and prevent SSR issues with Three.js / WebGL.
 */

'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import dynamic from 'next/dynamic';
import { VehicleSpec } from './engine/types';
import { GameStoreContext, useGameReducer } from './hooks/useGameStore';
import { useKeyboard } from './hooks/useKeyboard';
import VehicleSelect from './ui/VehicleSelect';
import HUD from './ui/HUD';
import PauseMenu from './ui/PauseMenu';
import MiniMap from './ui/MiniMap';

// Dynamic import – no SSR for the Three.js canvas
const GameCanvas = dynamic(() => import('./components/GameCanvas'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-zinc-950">
      <div className="text-center">
        <div className="w-12 h-12 border-2 border-zinc-700 border-t-white rounded-full animate-spin mx-auto mb-4" />
        <p className="text-zinc-400 text-sm">Loading game engine...</p>
      </div>
    </div>
  ),
});

type GamePhase = 'menu' | 'playing' | 'paused';

export default function Explore3DPage() {
  const [phase, setPhase] = useState<GamePhase>('menu');
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleSpec | null>(null);
  const [gameState, dispatch] = useGameReducer();
  const inputRef = useKeyboard();

  // FPS counter
  const fpsRef = useRef({ frames: 0, lastTime: performance.now() });
  useEffect(() => {
    if (phase !== 'playing') return;
    let running = true;
    const tick = () => {
      if (!running) return;
      fpsRef.current.frames++;
      const now = performance.now();
      if (now - fpsRef.current.lastTime >= 1000) {
        dispatch({ type: 'UPDATE_FPS', fps: fpsRef.current.frames });
        fpsRef.current.frames = 0;
        fpsRef.current.lastTime = now;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return () => { running = false; };
  }, [phase, dispatch]);

  // Handle vehicle selection → start game
  const handleSelectVehicle = useCallback((vehicle: VehicleSpec) => {
    setSelectedVehicle(vehicle);
    dispatch({ type: 'SELECT_VEHICLE', vehicle });
    dispatch({ type: 'SET_PHASE', phase: 'playing' });
    setPhase('playing');
  }, [dispatch]);

  // Pause / resume
  const handlePause = useCallback(() => {
    setPhase('paused');
    dispatch({ type: 'SET_PHASE', phase: 'paused' });
  }, [dispatch]);

  const handleResume = useCallback(() => {
    setPhase('playing');
    dispatch({ type: 'SET_PHASE', phase: 'playing' });
  }, [dispatch]);

  const handleQuit = useCallback(() => {
    setPhase('menu');
    setSelectedVehicle(null);
    dispatch({ type: 'RESET' });
  }, [dispatch]);

  // Escape key for pause/resume
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        if (phase === 'playing') handlePause();
        else if (phase === 'paused') handleResume();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, handlePause, handleResume]);

  // Memoize context value to prevent unnecessary re-renders
  const contextValue = useMemo(
    () => ({ state: gameState, dispatch }),
    [gameState, dispatch],
  );

  return (
    <GameStoreContext.Provider value={contextValue}>
      {phase === 'menu' ? (
        <VehicleSelect onSelect={handleSelectVehicle} />
      ) : (
        <div className="relative w-full h-full">
          {/* 3D Canvas */}
          {selectedVehicle && (
            <GameCanvas vehicle={selectedVehicle} inputRef={inputRef} />
          )}

          {/* HUD overlay */}
          <HUD
            isAirplane={selectedVehicle?.physics.type === 'airplane'}
            onPause={handlePause}
          />

          {/* Mini-map */}
          <MiniMap />

          {/* FPS counter (top right, subtle) */}
          <div className="absolute top-4 right-28 z-10 text-white/30 text-xs font-mono">
            {gameState.fps} FPS
          </div>

          {/* Pause menu */}
          {phase === 'paused' && selectedVehicle && (
            <PauseMenu
              onResume={handleResume}
              onQuit={handleQuit}
              vehicleName={selectedVehicle.name}
            />
          )}
        </div>
      )}
    </GameStoreContext.Provider>
  );
}
