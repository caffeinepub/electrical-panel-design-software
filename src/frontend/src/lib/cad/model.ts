// CAD data model types and utilities
export type CadEntityType = 'line' | 'rectangle' | 'circle' | 'arc' | 'symbol' | 'dimension';

export interface CadPoint {
  x: number;
  y: number;
}

export interface CadEntity {
  id: string;
  type: CadEntityType;
  layer: string;
  data: any;
}

export interface LineEntity extends CadEntity {
  type: 'line';
  data: {
    start: CadPoint;
    end: CadPoint;
  };
}

export interface RectangleEntity extends CadEntity {
  type: 'rectangle';
  data: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface CircleEntity extends CadEntity {
  type: 'circle';
  data: {
    center: CadPoint;
    radius: number;
  };
}

export interface ArcEntity extends CadEntity {
  type: 'arc';
  data: {
    center: CadPoint;
    radius: number;
    startAngle: number;
    endAngle: number;
  };
}

export interface SymbolEntity extends CadEntity {
  type: 'symbol';
  data: {
    position: CadPoint;
    symbolType: string;
    rotation: number;
    scale: number;
  };
}

export interface DimensionEntity extends CadEntity {
  type: 'dimension';
  data: {
    start: CadPoint;
    end: CadPoint;
    distance: number;
  };
}

export interface CadLayer {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  color: string;
}

export interface CadSettings {
  gridSize: number;
  snapToGrid: boolean;
  showGrid: boolean;
  units: 'mm' | 'cm' | 'm';
}

export interface CadDrawing {
  entities: CadEntity[];
  layers: CadLayer[];
  settings: CadSettings;
  activeLayerId: string;
}

export const DEFAULT_LAYER: CadLayer = {
  id: 'layer-0',
  name: 'Layer 0',
  visible: true,
  locked: false,
  color: '#ffffff',
};

export const DEFAULT_SETTINGS: CadSettings = {
  gridSize: 10,
  snapToGrid: true,
  showGrid: true,
  units: 'mm',
};

export function createEmptyDrawing(): CadDrawing {
  return {
    entities: [],
    layers: [DEFAULT_LAYER],
    settings: DEFAULT_SETTINGS,
    activeLayerId: DEFAULT_LAYER.id,
  };
}

export function generateEntityId(): string {
  return `entity-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function generateLayerId(): string {
  return `layer-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
