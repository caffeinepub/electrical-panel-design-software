// Layer management utilities
import type { CadLayer, CadDrawing } from './model';
import { generateLayerId } from './model';

export function createLayer(name: string, color: string = '#ffffff'): CadLayer {
  return {
    id: generateLayerId(),
    name,
    visible: true,
    locked: false,
    color,
  };
}

export function addLayer(drawing: CadDrawing, layer: CadLayer): CadDrawing {
  return {
    ...drawing,
    layers: [...drawing.layers, layer],
  };
}

export function removeLayer(drawing: CadDrawing, layerId: string): CadDrawing {
  // Don't allow removing the last layer
  if (drawing.layers.length <= 1) return drawing;

  const newLayers = drawing.layers.filter((l) => l.id !== layerId);
  const newActiveLayerId =
    drawing.activeLayerId === layerId ? newLayers[0].id : drawing.activeLayerId;

  // Remove entities on the deleted layer
  const newEntities = drawing.entities.filter((e) => e.layer !== layerId);

  return {
    ...drawing,
    layers: newLayers,
    entities: newEntities,
    activeLayerId: newActiveLayerId,
  };
}

export function updateLayer(drawing: CadDrawing, layerId: string, updates: Partial<CadLayer>): CadDrawing {
  return {
    ...drawing,
    layers: drawing.layers.map((l) => (l.id === layerId ? { ...l, ...updates } : l)),
  };
}

export function toggleLayerVisibility(drawing: CadDrawing, layerId: string): CadDrawing {
  return updateLayer(drawing, layerId, {
    visible: !drawing.layers.find((l) => l.id === layerId)?.visible,
  });
}

export function setActiveLayer(drawing: CadDrawing, layerId: string): CadDrawing {
  return {
    ...drawing,
    activeLayerId: layerId,
  };
}

export function reorderLayers(drawing: CadDrawing, fromIndex: number, toIndex: number): CadDrawing {
  const newLayers = [...drawing.layers];
  const [removed] = newLayers.splice(fromIndex, 1);
  newLayers.splice(toIndex, 0, removed);

  return {
    ...drawing,
    layers: newLayers,
  };
}
