/**
 * Global constants for the exploration game.
 * Centralizes tuning values for world size, physics, and rendering.
 */

// ── World ───────────────────────────────────────────────────────────

/** Total world extent in each direction from origin */
export const WORLD_SIZE = 2000;

/** Height of the ocean surface */
export const WATER_LEVEL = -0.5;

/** Terrain grid resolution (vertices per side) */
export const TERRAIN_RESOLUTION = 256;

/** Terrain height amplitude */
export const TERRAIN_HEIGHT = 40;

/** City grid size (number of blocks per side) */
export const CITY_BLOCKS = 12;

/** Block size in world units */
export const BLOCK_SIZE = 40;

/** Road width */
export const ROAD_WIDTH = 12;

/** Minimum building height */
export const BUILDING_MIN_HEIGHT = 8;

/** Maximum building height */
export const BUILDING_MAX_HEIGHT = 60;

// ── Physics ─────────────────────────────────────────────────────────

/** Gravity constant (units/s²) */
export const GRAVITY = 9.81;

/** Ground plane Y level in the city */
export const GROUND_LEVEL = 0.01;

/** Maximum altitude for airplanes */
export const MAX_ALTITUDE = 500;

/** Boundary softness – how far from edge the push-back starts */
export const BOUNDARY_MARGIN = 100;

// ── Rendering ───────────────────────────────────────────────────────

/** Shadow map resolution */
export const SHADOW_MAP_SIZE = 2048;

/** Fog near distance */
export const FOG_NEAR = 200;

/** Fog far distance */
export const FOG_FAR = 1800;

/** Ambient light intensity */
export const AMBIENT_INTENSITY = 0.4;

/** Directional light intensity */
export const SUN_INTENSITY = 1.6;

/** Sun position */
export const SUN_POSITION: [number, number, number] = [400, 300, 200];

// ── Camera ──────────────────────────────────────────────────────────

export const DEFAULT_CAMERA_DISTANCE = 12;
export const DEFAULT_CAMERA_HEIGHT = 5;
export const MIN_CAMERA_DISTANCE = 5;
export const MAX_CAMERA_DISTANCE = 50;
export const CAMERA_SMOOTHING = 0.08;

// ── LOD thresholds ──────────────────────────────────────────────────

export const LOD_NEAR = 100;
export const LOD_MID = 400;
export const LOD_FAR = 1000;
