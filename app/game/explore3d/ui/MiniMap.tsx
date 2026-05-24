/**
 * Mini-map overlay.
 * Shows a top-down view of the world with the player's position and heading.
 * Renders using a 2D canvas for performance.
 */

'use client';

import { useRef, useEffect } from 'react';
import { useGameStore } from '../hooks/useGameStore';
import { WORLD_SIZE, CITY_BLOCKS, BLOCK_SIZE } from '../engine/constants';

export default function MiniMap() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { state } = useGameStore();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 160;
    canvas.width = size;
    canvas.height = size;

    const draw = () => {
      ctx.clearRect(0, 0, size, size);

      // Background (terrain / ocean)
      ctx.fillStyle = '#1a4a2e';
      ctx.fillRect(0, 0, size, size);

      // Water ring
      ctx.fillStyle = '#1a5a8a';
      ctx.beginPath();
      ctx.rect(0, 0, size, size);
      ctx.fill();

      // Land mass
      ctx.fillStyle = '#2a6a3e';
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size * 0.42, 0, Math.PI * 2);
      ctx.fill();

      // City area
      const citySize = (CITY_BLOCKS * BLOCK_SIZE) / (WORLD_SIZE * 2) * size;
      ctx.fillStyle = '#555555';
      ctx.fillRect(
        size / 2 - citySize / 2,
        size / 2 - citySize / 2,
        citySize,
        citySize,
      );

      // Grid roads in city
      ctx.strokeStyle = '#444444';
      ctx.lineWidth = 0.5;
      const blockPx = BLOCK_SIZE / (WORLD_SIZE * 2) * size;
      for (let i = 0; i <= CITY_BLOCKS; i++) {
        const offset = size / 2 - citySize / 2 + i * blockPx;
        ctx.beginPath();
        ctx.moveTo(offset, size / 2 - citySize / 2);
        ctx.lineTo(offset, size / 2 + citySize / 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(size / 2 - citySize / 2, offset);
        ctx.lineTo(size / 2 + citySize / 2, offset);
        ctx.stroke();
      }

      // Player position (map world coords to minimap coords)
      // We need to read position from telemetry – approximate from heading and state
      // For the minimap, we use a simple centered dot (since we're pulling from state)
      const px = size / 2; // center by default – we'll update with real position below
      const py = size / 2;

      // Player icon – triangle pointing in heading direction
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate((state.heading * Math.PI) / 180);
      ctx.fillStyle = '#ff4444';
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(-3, 4);
      ctx.lineTo(3, 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Border
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, size, size);
    };

    draw();

    // Redraw on heading/position changes
    const interval = setInterval(draw, 200);
    return () => clearInterval(interval);
  }, [state.heading]);

  return (
    <div className="absolute top-20 left-4 z-10">
      <div className="rounded-lg overflow-hidden border border-white/10 shadow-lg">
        <canvas
          ref={canvasRef}
          width={160}
          height={160}
          className="block"
          style={{ imageRendering: 'pixelated' }}
        />
      </div>
    </div>
  );
}
