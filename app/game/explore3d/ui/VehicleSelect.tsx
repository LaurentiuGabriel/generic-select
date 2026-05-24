/**
 * Vehicle selection screen.
 * Displays cars and airplanes in a clean, responsive grid.
 * Matches the hosting site's design system (Inter font, zinc palette, clean spacing).
 */

'use client';

import { useState } from 'react';
import { VehicleSpec, VehicleCategory } from '../engine/types';
import { VEHICLES, getVehiclesByCategory } from '../engine/vehicles';

interface VehicleSelectProps {
  onSelect: (vehicle: VehicleSpec) => void;
}

export default function VehicleSelect({ onSelect }: VehicleSelectProps) {
  const [tab, setTab] = useState<VehicleCategory>('car');
  const [selected, setSelected] = useState<VehicleSpec | null>(null);

  const vehicles = getVehiclesByCategory(tab);

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col">
      {/* Header */}
      <div className="text-center pt-12 pb-8 px-4">
        <h1 className="text-5xl font-bold tracking-tight mb-3">
          Explore<span className="text-zinc-500">3D</span>
        </h1>
        <p className="text-zinc-400 text-lg max-w-md mx-auto">
          Choose your vehicle and explore a vast open world.
          Drive through cities or soar over mountains.
        </p>
      </div>

      {/* Category tabs */}
      <div className="flex justify-center gap-2 mb-8">
        <button
          onClick={() => { setTab('car'); setSelected(null); }}
          className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
            tab === 'car'
              ? 'bg-white text-zinc-900'
              : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white'
          }`}
        >
          Cars
        </button>
        <button
          onClick={() => { setTab('airplane'); setSelected(null); }}
          className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
            tab === 'airplane'
              ? 'bg-white text-zinc-900'
              : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white'
          }`}
        >
          Airplanes
        </button>
      </div>

      {/* Vehicle grid */}
      <div className="max-w-4xl mx-auto w-full px-4 pb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {vehicles.map((v) => (
            <button
              key={v.id}
              onClick={() => setSelected(v)}
              className={`group text-left rounded-2xl p-5 transition-all border ${
                selected?.id === v.id
                  ? 'bg-zinc-800 border-white/30 ring-2 ring-white/20'
                  : 'bg-zinc-900 border-zinc-800 hover:border-zinc-600 hover:bg-zinc-850'
              }`}
            >
              {/* Vehicle color preview */}
              <div className="flex items-center gap-4 mb-4">
                <div
                  className="w-16 h-16 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: v.color + '20', border: `2px solid ${v.color}` }}
                >
                  {v.category === 'car' ? (
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke={v.color} strokeWidth="1.5">
                      <path d="M5 17h14M5 17a2 2 0 01-2-2V9a2 2 0 012-2h2l2-3h6l2 3h2a2 2 0 012 2v6a2 2 0 01-2 2M5 17a2 2 0 100 4 2 2 0 000-4zM19 17a2 2 0 100 4 2 2 0 000-4z" />
                    </svg>
                  ) : (
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke={v.color} strokeWidth="1.5">
                      <path d="M2 12l9-7v4h8a3 3 0 013 3v0a3 3 0 01-3 3h-8v4l-9-7z" />
                      <path d="M19 12h3M14 5l-1 4M14 19l-1-4" />
                    </svg>
                  )}
                </div>
                <div>
                  <h3 className="text-white font-semibold text-lg">{v.name}</h3>
                  <p className="text-zinc-500 text-xs uppercase tracking-wider">{v.id.replace('-', ' ')}</p>
                </div>
              </div>

              <p className="text-zinc-400 text-sm mb-4 leading-relaxed">{v.description}</p>

              {/* Stats */}
              <div className="space-y-2">
                <StatBar label="Speed" value={v.maxSpeed / 250} color={v.color} />
                <StatBar label="Acceleration" value={v.acceleration / 60} color={v.color} />
                <StatBar label="Handling" value={v.turnRate / 3} color={v.color} />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Start button */}
      <div className="flex-1" />
      <div className="sticky bottom-0 bg-gradient-to-t from-zinc-950 via-zinc-950 to-transparent pt-8 pb-8">
        <div className="text-center">
          <button
            disabled={!selected}
            onClick={() => selected && onSelect(selected)}
            className={`px-10 py-4 rounded-xl text-lg font-semibold transition-all ${
              selected
                ? 'bg-white text-zinc-900 hover:bg-zinc-200 shadow-lg shadow-white/10 cursor-pointer'
                : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
            }`}
          >
            {selected ? `Start with ${selected.name}` : 'Select a vehicle to begin'}
          </button>
          {selected && (
            <p className="text-zinc-500 text-sm mt-3">
              Press Enter or click to start exploring
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function StatBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-zinc-500 text-xs w-20">{label}</span>
      <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${Math.min(100, value * 100)}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
