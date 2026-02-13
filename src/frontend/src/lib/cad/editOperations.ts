// Edit operation helpers for CAD entities
import type { CadEntity, CadPoint, CadDrawing, LineEntity, RectangleEntity, CircleEntity } from './model';
import { generateEntityId } from './model';
import { snapToGrid as snapPointToGrid } from './snapping';

/**
 * Compute the center point of an entity
 */
export function getEntityCenter(entity: CadEntity): CadPoint | null {
  switch (entity.type) {
    case 'line': {
      const line = entity as LineEntity;
      return {
        x: (line.data.start.x + line.data.end.x) / 2,
        y: (line.data.start.y + line.data.end.y) / 2,
      };
    }
    case 'rectangle': {
      const rect = entity as RectangleEntity;
      return {
        x: rect.data.x + rect.data.width / 2,
        y: rect.data.y + rect.data.height / 2,
      };
    }
    case 'circle': {
      const circle = entity as CircleEntity;
      return circle.data.center;
    }
    default:
      return null;
  }
}

/**
 * Translate an entity by a delta in world coordinates
 */
export function translateEntity(entity: CadEntity, delta: CadPoint): CadEntity {
  switch (entity.type) {
    case 'line': {
      const line = entity as LineEntity;
      return {
        ...entity,
        data: {
          start: {
            x: line.data.start.x + delta.x,
            y: line.data.start.y + delta.y,
          },
          end: {
            x: line.data.end.x + delta.x,
            y: line.data.end.y + delta.y,
          },
        },
      };
    }
    case 'rectangle': {
      const rect = entity as RectangleEntity;
      return {
        ...entity,
        data: {
          ...rect.data,
          x: rect.data.x + delta.x,
          y: rect.data.y + delta.y,
        },
      };
    }
    case 'circle': {
      const circle = entity as CircleEntity;
      return {
        ...entity,
        data: {
          ...circle.data,
          center: {
            x: circle.data.center.x + delta.x,
            y: circle.data.center.y + delta.y,
          },
        },
      };
    }
    default:
      return entity;
  }
}

/**
 * Copy an entity with a new ID and optional translation
 */
export function copyEntity(entity: CadEntity, delta: CadPoint = { x: 0, y: 0 }): CadEntity {
  const newEntity = {
    ...entity,
    id: generateEntityId(),
  };

  // Apply translation if delta is non-zero
  if (delta.x !== 0 || delta.y !== 0) {
    return translateEntity(newEntity, delta);
  }

  return newEntity;
}

/**
 * Rotate an entity around its center by a fixed angle (in radians)
 */
export function rotateEntity(entity: CadEntity, angleRad: number): CadEntity {
  const center = getEntityCenter(entity);
  if (!center) return entity;

  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);

  const rotatePoint = (p: CadPoint): CadPoint => {
    const dx = p.x - center.x;
    const dy = p.y - center.y;
    return {
      x: center.x + dx * cos - dy * sin,
      y: center.y + dx * sin + dy * cos,
    };
  };

  switch (entity.type) {
    case 'line': {
      const line = entity as LineEntity;
      return {
        ...entity,
        data: {
          start: rotatePoint(line.data.start),
          end: rotatePoint(line.data.end),
        },
      };
    }
    case 'rectangle': {
      const rect = entity as RectangleEntity;
      // For rectangles, we rotate the four corners
      const topLeft = { x: rect.data.x, y: rect.data.y };
      const topRight = { x: rect.data.x + rect.data.width, y: rect.data.y };
      const bottomLeft = { x: rect.data.x, y: rect.data.y + rect.data.height };
      const bottomRight = { x: rect.data.x + rect.data.width, y: rect.data.y + rect.data.height };

      const rotatedTopLeft = rotatePoint(topLeft);
      const rotatedTopRight = rotatePoint(topRight);
      const rotatedBottomLeft = rotatePoint(bottomLeft);
      const rotatedBottomRight = rotatePoint(bottomRight);

      // Find new bounding box
      const xs = [rotatedTopLeft.x, rotatedTopRight.x, rotatedBottomLeft.x, rotatedBottomRight.x];
      const ys = [rotatedTopLeft.y, rotatedTopRight.y, rotatedBottomLeft.y, rotatedBottomRight.y];
      const minX = Math.min(...xs);
      const minY = Math.min(...ys);
      const maxX = Math.max(...xs);
      const maxY = Math.max(...ys);

      return {
        ...entity,
        data: {
          x: minX,
          y: minY,
          width: maxX - minX,
          height: maxY - minY,
        },
      };
    }
    case 'circle': {
      // Circle rotation has no visual effect, but we return the entity unchanged
      return entity;
    }
    default:
      return entity;
  }
}

/**
 * Delete an entity from a drawing
 */
export function deleteEntity(drawing: CadDrawing, entityId: string): CadDrawing {
  return {
    ...drawing,
    entities: drawing.entities.filter((e) => e.id !== entityId),
  };
}

/**
 * Update an entity in a drawing
 */
export function updateEntity(drawing: CadDrawing, entityId: string, updatedEntity: CadEntity): CadDrawing {
  return {
    ...drawing,
    entities: drawing.entities.map((e) => (e.id === entityId ? updatedEntity : e)),
  };
}

/**
 * Add an entity to a drawing
 */
export function addEntity(drawing: CadDrawing, entity: CadEntity): CadDrawing {
  return {
    ...drawing,
    entities: [...drawing.entities, entity],
  };
}

/**
 * Get default copy offset (small offset to make copy visible)
 */
export function getDefaultCopyOffset(gridSize: number, enableSnapping: boolean): CadPoint {
  const offset = gridSize * 2;
  return enableSnapping ? snapPointToGrid({ x: offset, y: offset }, gridSize, true) : { x: offset, y: offset };
}
