// CAD data serialization/deserialization for backend
import type { CadDrawing, CadEntity, CadLayer } from './model';
import type { CadData, CadEntity as BackendCadEntity, CadLayer as BackendCadLayer } from '../../backend';

export function serializeDrawing(drawing: CadDrawing): CadData {
  return {
    entities: drawing.entities.map(serializeEntity),
    layers: drawing.layers.map(serializeLayer),
    gridSize: drawing.settings.gridSize,
    snapping: drawing.settings.snapToGrid,
  };
}

function serializeEntity(entity: CadEntity): BackendCadEntity {
  switch (entity.type) {
    case 'line':
      return {
        __kind__: 'line',
        line: {
          start: { x: entity.data.start.x, y: entity.data.start.y },
          end: { x: entity.data.end.x, y: entity.data.end.y },
          layer: entity.layer,
        },
      };
    case 'rectangle':
      return {
        __kind__: 'rectangle',
        rectangle: {
          topLeft: { x: entity.data.x, y: entity.data.y },
          bottomRight: { x: entity.data.x + entity.data.width, y: entity.data.y + entity.data.height },
          layer: entity.layer,
        },
      };
    case 'circle':
      return {
        __kind__: 'circle',
        circle: {
          center: { x: entity.data.center.x, y: entity.data.center.y },
          radius: entity.data.radius,
          layer: entity.layer,
        },
      };
    default:
      // For unsupported types, convert to a simple line
      return {
        __kind__: 'line',
        line: {
          start: { x: 0, y: 0 },
          end: { x: 0, y: 0 },
          layer: entity.layer,
        },
      };
  }
}

function serializeLayer(layer: CadLayer): BackendCadLayer {
  return {
    name: layer.name,
    color: layer.color,
    visible: layer.visible,
  };
}

export function deserializeDrawing(cadData: CadData | null, drawing: CadDrawing): CadDrawing {
  if (!cadData) return drawing;

  const entities: CadEntity[] = cadData.entities.map((e, idx) => deserializeEntity(e, idx));
  const layers: CadLayer[] = cadData.layers.map((l, idx) => deserializeLayer(l, idx));

  return {
    entities,
    layers: layers.length > 0 ? layers : drawing.layers,
    settings: {
      ...drawing.settings,
      gridSize: cadData.gridSize,
      snapToGrid: cadData.snapping,
    },
    activeLayerId: layers.length > 0 ? layers[0].id : drawing.activeLayerId,
  };
}

function deserializeEntity(entity: BackendCadEntity, index: number): CadEntity {
  const id = `entity-${index}`;

  if (entity.__kind__ === 'line') {
    return {
      id,
      type: 'line',
      layer: entity.line.layer,
      data: {
        start: entity.line.start,
        end: entity.line.end,
      },
    };
  } else if (entity.__kind__ === 'rectangle') {
    return {
      id,
      type: 'rectangle',
      layer: entity.rectangle.layer,
      data: {
        x: entity.rectangle.topLeft.x,
        y: entity.rectangle.topLeft.y,
        width: entity.rectangle.bottomRight.x - entity.rectangle.topLeft.x,
        height: entity.rectangle.bottomRight.y - entity.rectangle.topLeft.y,
      },
    };
  } else if (entity.__kind__ === 'circle') {
    return {
      id,
      type: 'circle',
      layer: entity.circle.layer,
      data: {
        center: entity.circle.center,
        radius: entity.circle.radius,
      },
    };
  }

  // Fallback
  return {
    id,
    type: 'line',
    layer: 'layer-0',
    data: { start: { x: 0, y: 0 }, end: { x: 0, y: 0 } },
  };
}

function deserializeLayer(layer: BackendCadLayer, index: number): CadLayer {
  return {
    id: `layer-${index}`,
    name: layer.name,
    visible: layer.visible,
    locked: false,
    color: layer.color,
  };
}
