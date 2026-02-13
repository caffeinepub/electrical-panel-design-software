import React from 'react';
import { Button } from '@/components/ui/button';
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import type { ViewportState } from '../../lib/cad/viewport';
import { DEFAULT_VIEWPORT } from '../../lib/cad/viewport';

interface CadViewportControlsProps {
  viewport: ViewportState;
  onViewportChange: (viewport: ViewportState) => void;
}

export default function CadViewportControls({ viewport, onViewportChange }: CadViewportControlsProps) {
  const handleZoomIn = () => {
    onViewportChange({
      ...viewport,
      scale: Math.min(10, viewport.scale * 1.2),
    });
  };

  const handleZoomOut = () => {
    onViewportChange({
      ...viewport,
      scale: Math.max(0.1, viewport.scale / 1.2),
    });
  };

  const handleReset = () => {
    onViewportChange(DEFAULT_VIEWPORT);
  };

  return (
    <div className="flex items-center gap-1 bg-card border border-border rounded-md p-1">
      <Button
        variant="ghost"
        size="sm"
        onClick={handleZoomIn}
        title="Zoom In"
      >
        <ZoomIn className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={handleZoomOut}
        title="Zoom Out"
      >
        <ZoomOut className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={handleReset}
        title="Reset View"
      >
        <Maximize2 className="h-4 w-4" />
      </Button>
      <span className="text-xs text-muted-foreground px-2">
        {Math.round(viewport.scale * 100)}%
      </span>
    </div>
  );
}
