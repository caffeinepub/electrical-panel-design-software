// CAD tool types and utilities
export type ToolMode =
  | 'select'
  | 'pan'
  | 'line'
  | 'rectangle'
  | 'circle'
  | 'arc'
  | 'dimension'
  | 'move'
  | 'copy'
  | 'rotate'
  | 'delete';

export interface ToolState {
  mode: ToolMode;
  isDrawing: boolean;
  startPoint: { x: number; y: number } | null;
  currentPoint: { x: number; y: number } | null;
}

export const DEFAULT_TOOL_STATE: ToolState = {
  mode: 'select',
  isDrawing: false,
  startPoint: null,
  currentPoint: null,
};

export function getToolCursor(mode: ToolMode): string {
  switch (mode) {
    case 'select':
      return 'default';
    case 'pan':
      return 'grab';
    case 'line':
    case 'rectangle':
    case 'circle':
    case 'arc':
    case 'dimension':
      return 'crosshair';
    case 'move':
      return 'move';
    case 'copy':
      return 'copy';
    case 'rotate':
      return 'alias';
    case 'delete':
      return 'not-allowed';
    default:
      return 'default';
  }
}

export function getToolLabel(mode: ToolMode): string {
  switch (mode) {
    case 'select':
      return 'Select';
    case 'pan':
      return 'Pan';
    case 'line':
      return 'Line';
    case 'rectangle':
      return 'Rectangle';
    case 'circle':
      return 'Circle';
    case 'arc':
      return 'Arc';
    case 'dimension':
      return 'Dimension';
    case 'move':
      return 'Move';
    case 'copy':
      return 'Copy';
    case 'rotate':
      return 'Rotate';
    case 'delete':
      return 'Delete';
    default:
      return 'Unknown';
  }
}
