// Geometry calculation utilities
import type { CadPoint } from './model';

export function distance(p1: CadPoint, p2: CadPoint): number {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export function midpoint(p1: CadPoint, p2: CadPoint): CadPoint {
  return {
    x: (p1.x + p2.x) / 2,
    y: (p1.y + p2.y) / 2,
  };
}

export function angle(p1: CadPoint, p2: CadPoint): number {
  return Math.atan2(p2.y - p1.y, p2.x - p1.x);
}

export function pointOnCircle(center: CadPoint, radius: number, angleRad: number): CadPoint {
  return {
    x: center.x + radius * Math.cos(angleRad),
    y: center.y + radius * Math.sin(angleRad),
  };
}

export function normalizeAngle(angle: number): number {
  while (angle < 0) angle += Math.PI * 2;
  while (angle >= Math.PI * 2) angle -= Math.PI * 2;
  return angle;
}

export function arcToPoints(
  center: CadPoint,
  radius: number,
  startAngle: number,
  endAngle: number,
  segments: number = 32
): CadPoint[] {
  const points: CadPoint[] = [];
  const angleStep = (endAngle - startAngle) / segments;

  for (let i = 0; i <= segments; i++) {
    const angle = startAngle + angleStep * i;
    points.push(pointOnCircle(center, radius, angle));
  }

  return points;
}

/**
 * Compute end point from start point using length and angle
 * @param start Starting point
 * @param length Distance from start point
 * @param angleDegrees Angle in degrees (0 = right, 90 = up)
 * @returns End point
 */
export function pointFromLengthAngle(start: CadPoint, length: number, angleDegrees: number): CadPoint {
  const angleRad = (angleDegrees * Math.PI) / 180;
  return {
    x: start.x + length * Math.cos(angleRad),
    y: start.y + length * Math.sin(angleRad),
  };
}
