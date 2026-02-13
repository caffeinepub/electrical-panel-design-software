// Measurement and dimension utilities
import type { CadPoint } from './model';
import { distance } from './geometry';

export function formatDistance(dist: number, units: 'mm' | 'cm' | 'm'): string {
  const rounded = Math.round(dist * 100) / 100;
  return `${rounded} ${units}`;
}

export function calculateDimensionLabel(start: CadPoint, end: CadPoint, units: 'mm' | 'cm' | 'm'): string {
  const dist = distance(start, end);
  return formatDistance(dist, units);
}

export function getDimensionLabelPosition(start: CadPoint, end: CadPoint): CadPoint {
  return {
    x: (start.x + end.x) / 2,
    y: (start.y + end.y) / 2 - 10,
  };
}
