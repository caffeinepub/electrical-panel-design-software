import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Eye, EyeOff, Plus, Trash2, Edit2, Check, X } from 'lucide-react';
import type { CadDrawing } from '../../lib/cad/model';
import { createLayer, addLayer, removeLayer, toggleLayerVisibility, setActiveLayer, updateLayer } from '../../lib/cad/layers';

interface CadLayersPanelProps {
  drawing: CadDrawing;
  onDrawingChange: (drawing: CadDrawing) => void;
}

export default function CadLayersPanel({ drawing, onDrawingChange }: CadLayersPanelProps) {
  const [editingLayerId, setEditingLayerId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const handleAddLayer = () => {
    const newLayer = createLayer(`Layer ${drawing.layers.length}`);
    onDrawingChange(addLayer(drawing, newLayer));
  };

  const handleRemoveLayer = (layerId: string) => {
    onDrawingChange(removeLayer(drawing, layerId));
  };

  const handleToggleVisibility = (layerId: string) => {
    onDrawingChange(toggleLayerVisibility(drawing, layerId));
  };

  const handleSetActive = (layerId: string) => {
    onDrawingChange(setActiveLayer(drawing, layerId));
  };

  const handleStartEdit = (layerId: string, currentName: string) => {
    setEditingLayerId(layerId);
    setEditingName(currentName);
  };

  const handleSaveEdit = (layerId: string) => {
    if (editingName.trim()) {
      onDrawingChange(updateLayer(drawing, layerId, { name: editingName.trim() }));
    }
    setEditingLayerId(null);
    setEditingName('');
  };

  const handleCancelEdit = () => {
    setEditingLayerId(null);
    setEditingName('');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Layers
        </h3>
        <Button size="sm" variant="ghost" onClick={handleAddLayer} title="Add Layer">
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <div className="space-y-2">
        {drawing.layers.map((layer) => (
          <div
            key={layer.id}
            className={`flex items-center gap-2 p-2 rounded border ${
              drawing.activeLayerId === layer.id
                ? 'border-primary bg-primary/10'
                : 'border-border bg-card'
            }`}
            onClick={() => handleSetActive(layer.id)}
          >
            <Button
              size="sm"
              variant="ghost"
              className="h-6 w-6 p-0"
              onClick={(e) => {
                e.stopPropagation();
                handleToggleVisibility(layer.id);
              }}
              title={layer.visible ? 'Hide Layer' : 'Show Layer'}
            >
              {layer.visible ? (
                <Eye className="h-3 w-3" />
              ) : (
                <EyeOff className="h-3 w-3 text-muted-foreground" />
              )}
            </Button>

            {editingLayerId === layer.id ? (
              <>
                <Input
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  className="h-6 text-xs flex-1"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveEdit(layer.id);
                    if (e.key === 'Escape') handleCancelEdit();
                  }}
                />
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 w-6 p-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSaveEdit(layer.id);
                  }}
                >
                  <Check className="h-3 w-3" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 w-6 p-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCancelEdit();
                  }}
                >
                  <X className="h-3 w-3" />
                </Button>
              </>
            ) : (
              <>
                <div
                  className="w-4 h-4 rounded border border-border"
                  style={{ backgroundColor: layer.color }}
                />
                <span className="flex-1 text-xs font-mono">{layer.name}</span>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 w-6 p-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleStartEdit(layer.id, layer.name);
                  }}
                  title="Rename Layer"
                >
                  <Edit2 className="h-3 w-3" />
                </Button>
                {drawing.layers.length > 1 && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 w-6 p-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveLayer(layer.id);
                    }}
                    title="Delete Layer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                )}
              </>
            )}
          </div>
        ))}
      </div>

      <div className="text-xs text-muted-foreground">
        <p>Click a layer to make it active</p>
        <p>New entities will be added to the active layer</p>
      </div>
    </div>
  );
}
