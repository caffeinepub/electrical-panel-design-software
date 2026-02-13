// Viewport transformation utilities
import type { CadPoint } from './model';

export interface ViewportState {
  x: number;
  y: number;
  scale: number;
}

export const DEFAULT_VIEWPORT: ViewportState = {
  x: 0,
  y: 0,
  scale: 1,
};

export function screenToWorld(screenPoint: CadPoint, viewport: ViewportState): CadPoint {
  return {
    x: (screenPoint.x - viewport.x) / viewport.scale,
    y: (screenPoint.y - viewport.y) / viewport.scale,
  };
}

export function worldToScreen(worldPoint: CadPoint, viewport: ViewportState): CadPoint {
  return {
    x: worldPoint.x * viewport.scale + viewport.x,
    y: worldPoint.y * viewport.scale + viewport.y,
  };
}

export function zoomAtPoint(
  viewport: ViewportState,
  zoomPoint: CadPoint,
  scaleDelta: number
): ViewportState {
  const oldScale = viewport.scale;
  const newScale = Math.max(0.1, Math.min(10, oldScale * scaleDelta));

  const worldPoint = screenToWorld(zoomPoint, viewport);

  return {
    x: zoomPoint.x - worldPoint.x * newScale,
    y: zoomPoint.y - worldPoint.y * newScale,
    scale: newScale,
  };
}

export function panViewport(viewport: ViewportState, dx: number, dy: number): ViewportState {
  return {
    ...viewport,
    x: viewport.x + dx,
    y: viewport.y + dy,
  };
}
