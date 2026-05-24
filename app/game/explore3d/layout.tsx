/**
 * Game layout – strips the main site header/footer for immersive gameplay.
 * Full-screen with no scrolling.
 */

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Explore3D – Open World Driving & Flying Game',
  description: 'A browser-based 3D exploration game. Drive cars or fly airplanes through a vast open world with realistic cities, terrain, and oceans.',
};

export default function GameLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 overflow-hidden bg-zinc-950">
      {children}
    </div>
  );
}
