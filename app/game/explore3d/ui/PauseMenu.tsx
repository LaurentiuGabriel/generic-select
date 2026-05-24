/**
 * Pause menu overlay.
 * Shows when the game is paused with resume and quit options.
 */

'use client';

interface PauseMenuProps {
  onResume: () => void;
  onQuit: () => void;
  vehicleName: string;
}

export default function PauseMenu({ onResume, onQuit, vehicleName }: PauseMenuProps) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-zinc-700 rounded-2xl p-8 max-w-sm w-full mx-4 shadow-2xl">
        <h2 className="text-white text-2xl font-bold text-center mb-2">Paused</h2>
        <p className="text-zinc-400 text-sm text-center mb-6">
          Currently driving: <span className="text-white font-medium">{vehicleName}</span>
        </p>

        <div className="space-y-3">
          <button
            onClick={onResume}
            className="w-full py-3 rounded-xl bg-white text-zinc-900 font-semibold hover:bg-zinc-200 transition-colors"
          >
            Resume
          </button>
          <button
            onClick={onQuit}
            className="w-full py-3 rounded-xl bg-zinc-800 text-white font-medium hover:bg-zinc-700 transition-colors border border-zinc-600"
          >
            Back to Menu
          </button>
        </div>

        <p className="text-zinc-600 text-xs text-center mt-4">
          Press <kbd className="text-zinc-400">Esc</kbd> to resume
        </p>
      </div>
    </div>
  );
}
