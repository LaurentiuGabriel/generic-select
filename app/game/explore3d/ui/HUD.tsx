/**
 * Heads-Up Display overlay.
 * Shows speed, altitude (for airplanes), heading compass, and controls hint.
 * Positioned as a fixed overlay above the 3D canvas.
 */

'use client';

import { useGameStore } from '../hooks/useGameStore';

interface HUDProps {
  isAirplane: boolean;
  onPause: () => void;
}

export default function HUD({ isAirplane, onPause }: HUDProps) {
  const { state } = useGameStore();

  // Convert speed to "km/h" equivalent (multiply for display feel)
  const displaySpeed = Math.round(state.speed * 3.6);
  const displayAltitude = Math.round(state.altitude);
  const displayHeading = Math.round(state.heading);

  // Compass direction
  const getCompassDir = (deg: number) => {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const idx = Math.round(deg / 45) % 8;
    return dirs[idx];
  };

  return (
    <div className="absolute inset-0 pointer-events-none z-10">
      {/* Top bar – pause button */}
      <div className="absolute top-4 right-4 pointer-events-auto">
        <button
          onClick={onPause}
          className="px-4 py-2 bg-black/60 text-white rounded-lg text-sm font-medium
                     hover:bg-black/80 transition-colors backdrop-blur-sm border border-white/10"
        >
          ESC / Pause
        </button>
      </div>

      {/* Bottom left – Speed gauge */}
      <div className="absolute bottom-6 left-6 flex flex-col gap-2">
        {/* Speed */}
        <div className="bg-black/60 backdrop-blur-sm rounded-xl px-5 py-3 border border-white/10 min-w-[160px]">
          <div className="text-white/60 text-xs font-medium uppercase tracking-wider mb-1">Speed</div>
          <div className="flex items-baseline gap-1">
            <span className="text-white text-3xl font-bold tabular-nums">{displaySpeed}</span>
            <span className="text-white/50 text-sm">km/h</span>
          </div>
          {/* Speed bar */}
          <div className="mt-2 h-1 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-red-500 rounded-full transition-all duration-100"
              style={{ width: `${Math.min(100, (state.speed / 200) * 100)}%` }}
            />
          </div>
        </div>

        {/* Altitude (airplanes only) */}
        {isAirplane && (
          <div className="bg-black/60 backdrop-blur-sm rounded-xl px-5 py-3 border border-white/10 min-w-[160px]">
            <div className="text-white/60 text-xs font-medium uppercase tracking-wider mb-1">Altitude</div>
            <div className="flex items-baseline gap-1">
              <span className="text-white text-3xl font-bold tabular-nums">{displayAltitude}</span>
              <span className="text-white/50 text-sm">m</span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom center – Compass */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
        <div className="bg-black/60 backdrop-blur-sm rounded-xl px-5 py-3 border border-white/10 text-center">
          <div className="text-white/60 text-xs font-medium uppercase tracking-wider mb-1">Heading</div>
          <div className="flex items-baseline gap-2 justify-center">
            <span className="text-white text-2xl font-bold tabular-nums">{displayHeading}°</span>
            <span className="text-white/50 text-sm">{getCompassDir(state.heading)}</span>
          </div>
        </div>
      </div>

      {/* Bottom right – Controls hint */}
      <div className="absolute bottom-6 right-6">
        <div className="bg-black/60 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/10 text-xs text-white/50">
          {isAirplane ? (
            <div className="space-y-1">
              <div><kbd className="text-white/80">W</kbd> / <kbd className="text-white/80">S</kbd> Throttle</div>
              <div><kbd className="text-white/80">A</kbd> / <kbd className="text-white/80">D</kbd> Roll &amp; Yaw</div>
              <div><kbd className="text-white/80">Q</kbd> / <kbd className="text-white/80">E</kbd> Pitch</div>
              <div><kbd className="text-white/80">Space</kbd> Air Brake</div>
              <div><kbd className="text-white/80">+</kbd> / <kbd className="text-white/80">-</kbd> Zoom</div>
            </div>
          ) : (
            <div className="space-y-1">
              <div><kbd className="text-white/80">W</kbd> / <kbd className="text-white/80">S</kbd> Accelerate / Brake</div>
              <div><kbd className="text-white/80">A</kbd> / <kbd className="text-white/80">D</kbd> Steer</div>
              <div><kbd className="text-white/80">Space</kbd> Handbrake</div>
              <div><kbd className="text-white/80">+</kbd> / <kbd className="text-white/80">-</kbd> Zoom</div>
            </div>
          )}
        </div>
      </div>

      {/* Top left – Mini compass rose */}
      <div className="absolute top-4 left-4">
        <div className="bg-black/60 backdrop-blur-sm rounded-full w-14 h-14 border border-white/10 flex items-center justify-center">
          <div
            className="w-10 h-10 relative"
            style={{ transform: `rotate(${-state.heading}deg)`, transition: 'transform 0.1s' }}
          >
            {/* North indicator */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-0"
              style={{
                borderLeft: '4px solid transparent',
                borderRight: '4px solid transparent',
                borderBottom: '10px solid #ef4444',
              }}
            />
            {/* South indicator */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0"
              style={{
                borderLeft: '4px solid transparent',
                borderRight: '4px solid transparent',
                borderTop: '10px solid white',
                opacity: 0.4,
              }}
            />
          </div>
        </div>
      </div>

      {/* Crosshair for airplanes */}
      {isAirplane && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="w-6 h-6 border border-white/30 rounded-full" />
          <div className="absolute top-1/2 left-0 w-2 h-px bg-white/30 -translate-y-1/2 -translate-x-full" />
          <div className="absolute top-1/2 right-0 w-2 h-px bg-white/30 -translate-y-1/2 translate-x-full" />
          <div className="absolute left-1/2 top-0 h-2 w-px bg-white/30 -translate-x-1/2 -translate-y-full" />
          <div className="absolute left-1/2 bottom-0 h-2 w-px bg-white/30 -translate-x-1/2 translate-y-full" />
        </div>
      )}
    </div>
  );
}
