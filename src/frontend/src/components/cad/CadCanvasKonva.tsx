import React, { useRef, useEffect, useState, useCallback, useImperativeHandle, forwardRef } from 'react';
import type { CadDrawing, CadEntity, CadPoint } from '../../lib/cad/model';
import { generateEntityId } from '../../lib/cad/model';
import type { ToolMode } from '../../lib/cad/tools';
import { getToolCursor } from '../../lib/cad/tools';
import type { ViewportState } from '../../lib/cad/viewport';
import { screenToWorld, zoomAtPoint, panViewport } from '../../lib/cad/viewport';
import { snapToGrid } from '../../lib/cad/snapping';
import { distance } from '../../lib/cad/geometry';
import {
  translateEntity,
  copyEntity,
  rotateEntity,
  deleteEntity,
  getEntityCenter,
  getDefaultCopyOffset,
} from '../../lib/cad/editOperations';

interface CadCanvasKonvaProps {
  drawing: CadDrawing;
  onDrawingChange: (drawing: CadDrawing) => void;
  toolMode: ToolMode;
  viewport: ViewportState;
  onViewportChange: (viewport: ViewportState) => void;
  selectedEntityId: string | null;
  onSelectEntity: (id: string | null) => void;
  onCursorWorldPointChange?: (point: CadPoint) => void;
  onLineStartPointChange?: (point: CadPoint | null) => void;
}

export interface CadCanvasHandle {
  cancelOperation: () => void;
  commitLineFromNumeric: (length: number, angle: number) => void;
}

const CadCanvasKonva = forwardRef<CadCanvasHandle, CadCanvasKonvaProps>(({
  drawing,
  onDrawingChange,
  toolMode,
  viewport,
  onViewportChange,
  selectedEntityId,
  onSelectEntity,
  onCursorWorldPointChange,
  onLineStartPointChange,
}, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPoint, setStartPoint] = useState<CadPoint | null>(null);
  const [currentPoint, setCurrentPoint] = useState<CadPoint | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState<CadPoint | null>(null);

  // Edit tool states
  const [isMoving, setIsMoving] = useState(false);
  const [moveStartWorld, setMoveStartWorld] = useState<CadPoint | null>(null);
  const [moveEntityStart, setMoveEntityStart] = useState<CadEntity | null>(null);

  const [isCopying, setIsCopying] = useState(false);
  const [copySourceEntity, setCopySourceEntity] = useState<CadEntity | null>(null);

  // Expose cancel and commit methods via ref
  useImperativeHandle(ref, () => ({
    cancelOperation: () => {
      setIsDrawing(false);
      setStartPoint(null);
      setCurrentPoint(null);
      setIsMoving(false);
      setMoveStartWorld(null);
      setMoveEntityStart(null);
      setIsCopying(false);
      setCopySourceEntity(null);
      setIsPanning(false);
      setPanStart(null);
      if (onLineStartPointChange) {
        onLineStartPointChange(null);
      }
    },
    commitLineFromNumeric: (length: number, angle: number) => {
      if (startPoint && toolMode === 'line') {
        // Calculate end point from length and angle
        const angleRad = (angle * Math.PI) / 180;
        const endPoint: CadPoint = {
          x: startPoint.x + length * Math.cos(angleRad),
          y: startPoint.y + length * Math.sin(angleRad),
        };

        const newEntity = createEntity('line', startPoint, endPoint, drawing.activeLayerId);
        if (newEntity) {
          onDrawingChange({
            ...drawing,
            entities: [...drawing.entities, newEntity],
          });
        }

        // Reset state
        setIsDrawing(false);
        setStartPoint(null);
        setCurrentPoint(null);
        if (onLineStartPointChange) {
          onLineStartPointChange(null);
        }
      }
    },
  }));

  // Update dimensions on resize
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  // Render canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, dimensions.width, dimensions.height);

    // Save context state
    ctx.save();

    // Apply viewport transform
    ctx.translate(viewport.x, viewport.y);
    ctx.scale(viewport.scale, viewport.scale);

    // Draw grid
    if (drawing.settings.showGrid) {
      drawGrid(ctx, dimensions, viewport, drawing.settings.gridSize);
    }

    // Draw entities
    drawing.entities.forEach((entity) => {
      const layer = drawing.layers.find((l) => l.id === entity.layer);
      if (!layer || !layer.visible) return;

      const isSelected = entity.id === selectedEntityId;
      drawEntity(ctx, entity, isSelected, layer.color);
    });

    // Draw preview for drawing tools
    if (isDrawing && startPoint && currentPoint) {
      drawPreview(ctx, toolMode, startPoint, currentPoint);
    }

    // Draw preview for move tool
    if (isMoving && moveEntityStart && moveStartWorld && currentPoint) {
      const delta = {
        x: currentPoint.x - moveStartWorld.x,
        y: currentPoint.y - moveStartWorld.y,
      };
      const previewEntity = translateEntity(moveEntityStart, delta);
      const layer = drawing.layers.find((l) => l.id === previewEntity.layer);
      drawEntity(ctx, previewEntity, true, layer?.color || '#ffffff');
    }

    // Draw preview for copy tool
    if (isCopying && copySourceEntity && currentPoint) {
      const center = getEntityCenter(copySourceEntity);
      if (center) {
        const delta = {
          x: currentPoint.x - center.x,
          y: currentPoint.y - center.y,
        };
        const previewEntity = translateEntity(copySourceEntity, delta);
        const layer = drawing.layers.find((l) => l.id === previewEntity.layer);
        drawEntity(ctx, previewEntity, true, layer?.color || '#ffffff');
      }
    }

    // Draw empty state
    if (drawing.entities.length === 0 && !isDrawing) {
      ctx.restore();
      ctx.fillStyle = '#666';
      ctx.font = '16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Start drawing by selecting a tool', dimensions.width / 2, dimensions.height / 2);
      ctx.save();
      ctx.translate(viewport.x, viewport.y);
      ctx.scale(viewport.scale, viewport.scale);
    }

    // Restore context state
    ctx.restore();
  }, [
    drawing,
    viewport,
    dimensions,
    isDrawing,
    startPoint,
    currentPoint,
    selectedEntityId,
    toolMode,
    isMoving,
    moveEntityStart,
    moveStartWorld,
    isCopying,
    copySourceEntity,
  ]);

  const getWorldPoint = useCallback(
    (clientX: number, clientY: number): CadPoint => {
      if (!containerRef.current) return { x: 0, y: 0 };

      const rect = containerRef.current.getBoundingClientRect();
      const screenPoint = { x: clientX - rect.left, y: clientY - rect.top };
      const worldPoint = screenToWorld(screenPoint, viewport);
      return snapToGrid(worldPoint, drawing.settings.gridSize, drawing.settings.snapToGrid);
    },
    [viewport, drawing.settings.gridSize, drawing.settings.snapToGrid]
  );

  const handleMouseDown = (e: React.MouseEvent) => {
    const worldPoint = getWorldPoint(e.clientX, e.clientY);

    if (toolMode === 'pan') {
      setIsPanning(true);
      setPanStart({ x: e.clientX, y: e.clientY });
      return;
    }

    if (toolMode === 'select') {
      const clickedEntity = drawing.entities.find((entity) => {
        return isPointNearEntity(worldPoint, entity);
      });
      onSelectEntity(clickedEntity ? clickedEntity.id : null);
      return;
    }

    // Move tool
    if (toolMode === 'move') {
      if (selectedEntityId) {
        const entity = drawing.entities.find((e) => e.id === selectedEntityId);
        if (entity) {
          setIsMoving(true);
          setMoveStartWorld(worldPoint);
          setMoveEntityStart(entity);
        }
      }
      return;
    }

    // Copy tool
    if (toolMode === 'copy') {
      if (selectedEntityId) {
        const entity = drawing.entities.find((e) => e.id === selectedEntityId);
        if (entity) {
          setIsCopying(true);
          setCopySourceEntity(entity);
          setCurrentPoint(worldPoint);
        }
      }
      return;
    }

    // Rotate tool
    if (toolMode === 'rotate') {
      if (selectedEntityId) {
        const entity = drawing.entities.find((e) => e.id === selectedEntityId);
        if (entity) {
          // Rotate by 90 degrees (π/2 radians)
          const rotatedEntity = rotateEntity(entity, Math.PI / 2);
          onDrawingChange({
            ...drawing,
            entities: drawing.entities.map((e) => (e.id === selectedEntityId ? rotatedEntity : e)),
          });
        }
      }
      return;
    }

    // Delete tool
    if (toolMode === 'delete') {
      if (selectedEntityId) {
        onDrawingChange(deleteEntity(drawing, selectedEntityId));
        onSelectEntity(null);
      }
      return;
    }

    if (['line', 'rectangle', 'circle', 'arc', 'dimension'].includes(toolMode)) {
      setIsDrawing(true);
      setStartPoint(worldPoint);
      setCurrentPoint(worldPoint);
      
      // Notify parent about LINE start point
      if (toolMode === 'line' && onLineStartPointChange) {
        onLineStartPointChange(worldPoint);
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const worldPoint = getWorldPoint(e.clientX, e.clientY);

    // Always update cursor world point
    if (onCursorWorldPointChange) {
      onCursorWorldPointChange(worldPoint);
    }

    if (isPanning && panStart) {
      const dx = e.clientX - panStart.x;
      const dy = e.clientY - panStart.y;
      onViewportChange(panViewport(viewport, dx, dy));
      setPanStart({ x: e.clientX, y: e.clientY });
      return;
    }

    if (isDrawing && startPoint) {
      setCurrentPoint(worldPoint);
      return;
    }

    if (isMoving && moveStartWorld) {
      setCurrentPoint(worldPoint);
      return;
    }

    if (isCopying) {
      setCurrentPoint(worldPoint);
      return;
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    const worldPoint = getWorldPoint(e.clientX, e.clientY);

    if (isPanning) {
      setIsPanning(false);
      setPanStart(null);
      return;
    }

    // Complete move operation
    if (isMoving && moveEntityStart && moveStartWorld && selectedEntityId) {
      const delta = {
        x: worldPoint.x - moveStartWorld.x,
        y: worldPoint.y - moveStartWorld.y,
      };
      const movedEntity = translateEntity(moveEntityStart, delta);
      onDrawingChange({
        ...drawing,
        entities: drawing.entities.map((e) => (e.id === selectedEntityId ? movedEntity : e)),
      });
      setIsMoving(false);
      setMoveStartWorld(null);
      setMoveEntityStart(null);
      return;
    }

    // Complete copy operation
    if (isCopying && copySourceEntity) {
      const center = getEntityCenter(copySourceEntity);
      if (center) {
        const delta = {
          x: worldPoint.x - center.x,
          y: worldPoint.y - center.y,
        };
        // If delta is very small, use default offset
        const effectiveDelta =
          Math.abs(delta.x) < 1 && Math.abs(delta.y) < 1
            ? getDefaultCopyOffset(drawing.settings.gridSize, drawing.settings.snapToGrid)
            : delta;

        const copiedEntity = copyEntity(copySourceEntity, effectiveDelta);
        onDrawingChange({
          ...drawing,
          entities: [...drawing.entities, copiedEntity],
        });
      }
      setIsCopying(false);
      setCopySourceEntity(null);
      setCurrentPoint(null);
      return;
    }

    // For LINE tool, don't auto-complete on mouse up if we're waiting for numeric input
    // Only complete if the user actually dragged to create a line
    if (isDrawing && startPoint && currentPoint && toolMode === 'line') {
      const dist = distance(startPoint, currentPoint);
      // Only auto-complete if user dragged more than 5 units
      if (dist > 5) {
        const newEntity = createEntity(toolMode, startPoint, currentPoint, drawing.activeLayerId);
        if (newEntity) {
          onDrawingChange({
            ...drawing,
            entities: [...drawing.entities, newEntity],
          });
        }
        setIsDrawing(false);
        setStartPoint(null);
        setCurrentPoint(null);
        if (onLineStartPointChange) {
          onLineStartPointChange(null);
        }
      }
      // If dist <= 5, keep the start point and wait for numeric input
      return;
    }

    if (isDrawing && startPoint && currentPoint) {
      const newEntity = createEntity(toolMode, startPoint, currentPoint, drawing.activeLayerId);
      if (newEntity) {
        onDrawingChange({
          ...drawing,
          entities: [...drawing.entities, newEntity],
        });
      }

      setIsDrawing(false);
      setStartPoint(null);
      setCurrentPoint(null);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();

    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const pointerPos = { x: e.clientX - rect.left, y: e.clientY - rect.top };

    const scaleBy = 1.05;
    const direction = e.deltaY > 0 ? 1 / scaleBy : scaleBy;

    onViewportChange(zoomAtPoint(viewport, pointerPos, direction));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const symbolType = e.dataTransfer.getData('symbolType');
    if (!symbolType) return;

    const worldPoint = getWorldPoint(e.clientX, e.clientY);

    const newEntity: CadEntity = {
      id: generateEntityId(),
      type: 'symbol',
      layer: drawing.activeLayerId,
      data: {
        position: worldPoint,
        symbolType,
        rotation: 0,
        scale: 1,
      },
    };

    onDrawingChange({
      ...drawing,
      entities: [...drawing.entities, newEntity],
    });
  };

  return (
    <div
      ref={containerRef}
      className="w-full h-full"
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      style={{ cursor: getToolCursor(toolMode) }}
    >
      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onWheel={handleWheel}
      />
    </div>
  );
});

CadCanvasKonva.displayName = 'CadCanvasKonva';

export default CadCanvasKonva;

// Helper functions
function drawGrid(
  ctx: CanvasRenderingContext2D,
  dimensions: { width: number; height: number },
  viewport: ViewportState,
  gridSize: number
) {
  ctx.strokeStyle = '#2a2a2a';
  ctx.lineWidth = 1 / viewport.scale;

  const startX = Math.floor(-viewport.x / viewport.scale / gridSize) * gridSize;
  const startY = Math.floor(-viewport.y / viewport.scale / gridSize) * gridSize;
  const endX = startX + dimensions.width / viewport.scale + gridSize;
  const endY = startY + dimensions.height / viewport.scale + gridSize;

  for (let x = startX; x <= endX; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, startY);
    ctx.lineTo(x, endY);
    ctx.stroke();
  }

  for (let y = startY; y <= endY; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(startX, y);
    ctx.lineTo(endX, y);
    ctx.stroke();
  }
}

function drawEntity(
  ctx: CanvasRenderingContext2D,
  entity: CadEntity,
  isSelected: boolean,
  color: string
) {
  ctx.strokeStyle = isSelected ? '#00ff00' : color;
  ctx.fillStyle = isSelected ? '#00ff00' : color;
  ctx.lineWidth = isSelected ? 2 : 1;

  switch (entity.type) {
    case 'line':
      ctx.beginPath();
      ctx.moveTo(entity.data.start.x, entity.data.start.y);
      ctx.lineTo(entity.data.end.x, entity.data.end.y);
      ctx.stroke();
      break;

    case 'rectangle':
      const width = entity.data.bottomRight.x - entity.data.topLeft.x;
      const height = entity.data.bottomRight.y - entity.data.topLeft.y;
      ctx.strokeRect(entity.data.topLeft.x, entity.data.topLeft.y, width, height);
      break;

    case 'circle':
      ctx.beginPath();
      ctx.arc(entity.data.center.x, entity.data.center.y, entity.data.radius, 0, Math.PI * 2);
      ctx.stroke();
      break;

    case 'symbol':
      drawSymbol(ctx, entity.data.position, entity.data.symbolType, entity.data.rotation, entity.data.scale);
      break;
  }
}

function drawPreview(
  ctx: CanvasRenderingContext2D,
  toolMode: ToolMode,
  start: CadPoint,
  current: CadPoint
) {
  ctx.strokeStyle = '#888888';
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 1;

  switch (toolMode) {
    case 'line':
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(current.x, current.y);
      ctx.stroke();
      break;

    case 'rectangle':
      const width = current.x - start.x;
      const height = current.y - start.y;
      ctx.strokeRect(start.x, start.y, width, height);
      break;

    case 'circle':
      const radius = distance(start, current);
      ctx.beginPath();
      ctx.arc(start.x, start.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      break;
  }

  ctx.setLineDash([]);
}

function drawSymbol(
  ctx: CanvasRenderingContext2D,
  position: CadPoint,
  symbolType: string,
  rotation: number,
  scale: number
) {
  ctx.save();
  ctx.translate(position.x, position.y);
  ctx.rotate(rotation);
  ctx.scale(scale, scale);

  // Simple symbol rendering (placeholder)
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.strokeRect(-10, -10, 20, 20);
  ctx.fillStyle = '#ffffff';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(symbolType.substring(0, 1).toUpperCase(), 0, 5);

  ctx.restore();
}

function createEntity(
  toolMode: ToolMode,
  start: CadPoint,
  end: CadPoint,
  layerId: string
): CadEntity | null {
  const id = generateEntityId();

  switch (toolMode) {
    case 'line':
      return {
        id,
        type: 'line',
        layer: layerId,
        data: { start, end },
      };

    case 'rectangle':
      return {
        id,
        type: 'rectangle',
        layer: layerId,
        data: { topLeft: start, bottomRight: end },
      };

    case 'circle':
      const radius = distance(start, end);
      return {
        id,
        type: 'circle',
        layer: layerId,
        data: { center: start, radius },
      };

    default:
      return null;
  }
}

function isPointNearEntity(point: CadPoint, entity: CadEntity, threshold: number = 5): boolean {
  switch (entity.type) {
    case 'line':
      return isPointNearLine(point, entity.data.start, entity.data.end, threshold);

    case 'rectangle':
      return isPointInRectangle(point, entity.data.topLeft, entity.data.bottomRight, threshold);

    case 'circle':
      const dist = distance(point, entity.data.center);
      return Math.abs(dist - entity.data.radius) < threshold;

    case 'symbol':
      return distance(point, entity.data.position) < 20;

    default:
      return false;
  }
}

function isPointNearLine(
  point: CadPoint,
  lineStart: CadPoint,
  lineEnd: CadPoint,
  threshold: number
): boolean {
  const lineLengthSquared =
    (lineEnd.x - lineStart.x) ** 2 + (lineEnd.y - lineStart.y) ** 2;

  if (lineLengthSquared === 0) {
    return distance(point, lineStart) < threshold;
  }

  const t = Math.max(
    0,
    Math.min(
      1,
      ((point.x - lineStart.x) * (lineEnd.x - lineStart.x) +
        (point.y - lineStart.y) * (lineEnd.y - lineStart.y)) /
        lineLengthSquared
    )
  );

  const projection = {
    x: lineStart.x + t * (lineEnd.x - lineStart.x),
    y: lineStart.y + t * (lineEnd.y - lineStart.y),
  };

  return distance(point, projection) < threshold;
}

function isPointInRectangle(
  point: CadPoint,
  topLeft: CadPoint,
  bottomRight: CadPoint,
  threshold: number
): boolean {
  const minX = Math.min(topLeft.x, bottomRight.x) - threshold;
  const maxX = Math.max(topLeft.x, bottomRight.x) + threshold;
  const minY = Math.min(topLeft.y, bottomRight.y) - threshold;
  const maxY = Math.max(topLeft.y, bottomRight.y) + threshold;

  return point.x >= minX && point.x <= maxX && point.y >= minY && point.y <= maxY;
}
