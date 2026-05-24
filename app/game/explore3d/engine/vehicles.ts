/**
 * Vehicle catalog – defines all selectable vehicles and their physics parameters.
 */

import { VehicleSpec } from './types';

export const VEHICLES: VehicleSpec[] = [
  // ── Cars ─────────────────────────────────────────────────────────
  {
    id: 'sports-car',
    name: 'Apex GT',
    category: 'car',
    description: 'A sleek sports car with blistering acceleration and razor-sharp handling.',
    maxSpeed: 80,
    acceleration: 35,
    braking: 50,
    turnRate: 2.8,
    color: '#e63946',
    physics: {
      type: 'car',
      friction: 0.98,
      maxSteerAngle: Math.PI / 6,
      wheelbase: 2.6,
      bodySize: [4.5, 1.2, 2.0],
    },
  },
  {
    id: 'suv',
    name: 'Ranger X',
    category: 'car',
    description: 'A rugged SUV built for any terrain. Stable and powerful.',
    maxSpeed: 55,
    acceleration: 22,
    braking: 40,
    turnRate: 2.0,
    color: '#2a9d8f',
    physics: {
      type: 'car',
      friction: 0.96,
      maxSteerAngle: Math.PI / 5,
      wheelbase: 3.2,
      bodySize: [5.0, 2.0, 2.2],
    },
  },
  {
    id: 'muscle-car',
    name: 'Thunder V8',
    category: 'car',
    description: 'Raw American muscle. Incredible straight-line speed, heavy on the curves.',
    maxSpeed: 75,
    acceleration: 40,
    braking: 35,
    turnRate: 1.8,
    color: '#f4a261',
    physics: {
      type: 'car',
      friction: 0.95,
      maxSteerAngle: Math.PI / 7,
      wheelbase: 2.8,
      bodySize: [4.8, 1.4, 2.1],
    },
  },

  // ── Airplanes ────────────────────────────────────────────────────
  {
    id: 'jet',
    name: 'Sky Viper',
    category: 'airplane',
    description: 'A modern jet fighter. Blinding speed and extreme maneuverability.',
    maxSpeed: 200,
    acceleration: 60,
    braking: 20,
    turnRate: 1.5,
    color: '#457b9d',
    physics: {
      type: 'airplane',
      liftFactor: 0.015,
      pitchRate: 1.8,
      rollRate: 2.5,
      yawRate: 1.0,
      stallSpeed: 30,
      wingspan: 12,
      fuselageLength: 16,
    },
  },
  {
    id: 'propeller',
    name: 'Barnstormer',
    category: 'airplane',
    description: 'A classic propeller plane. Nimble and perfect for sightseeing.',
    maxSpeed: 90,
    acceleration: 25,
    braking: 15,
    turnRate: 2.2,
    color: '#e9c46a',
    physics: {
      type: 'airplane',
      liftFactor: 0.025,
      pitchRate: 1.4,
      rollRate: 2.0,
      yawRate: 1.5,
      stallSpeed: 15,
      wingspan: 14,
      fuselageLength: 10,
    },
  },
  {
    id: 'stealth',
    name: 'Phantom X',
    category: 'airplane',
    description: 'A cutting-edge stealth aircraft. Silent and incredibly fast.',
    maxSpeed: 250,
    acceleration: 50,
    braking: 18,
    turnRate: 1.2,
    color: '#264653',
    physics: {
      type: 'airplane',
      liftFactor: 0.012,
      pitchRate: 1.6,
      rollRate: 2.2,
      yawRate: 0.8,
      stallSpeed: 40,
      wingspan: 18,
      fuselageLength: 20,
    },
  },
];

export function getVehicleById(id: string): VehicleSpec | undefined {
  return VEHICLES.find((v) => v.id === id);
}

export function getVehiclesByCategory(category: 'car' | 'airplane'): VehicleSpec[] {
  return VEHICLES.filter((v) => v.category === category);
}
