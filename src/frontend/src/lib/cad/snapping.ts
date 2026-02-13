// Snap-to-grid utilities
import type { CadPoint } from './model';

export function snapToGrid(point: CadPoint, gridSize: number, enabled: boolean): CadPoint {
  if (!enabled || gridSize <= 0) {
    return point;
  }

  return {
    x: Math.round(point.x / gridSize) * gridSize,
    y: Math.round(point.y / gridSize) * gridSize,
  };
}

export function snapDelta(delta: number, gridSize: number, enabled: boolean): number {
  if (!enabled || gridSize <= 0) {
    return delta;
  }

  return Math.round(delta / gridSize) * gridSize;
}

export function getSnapPoint(worldPoint: CadPoint, gridSize: number, snapEnabled: boolean): CadPoint {
  return snapToGrid(worldPoint, gridSize, snapEnabled);
}
