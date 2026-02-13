import { useRef, useState } from 'react';
import { Card } from '@/components/ui/card';
import type { PlacedComponent } from '../../types/layout';
import PlacedComponentNode from './PlacedComponentNode';

interface PanelCanvas2DProps {
  placedComponents: PlacedComponent[];
  onPlacedComponentsChange: (components: PlacedComponent[]) => void;
  selectedComponentId: string | null;
  onSelectComponent: (id: string | null) => void;
}

export default function PanelCanvas2D({
  placedComponents,
  onPlacedComponentsChange,
  selectedComponentId,
  onSelectComponent,
}: PanelCanvas2DProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<{ id: string; offsetX: number; offsetY: number } | null>(null);

  const handleMouseDown = (e: React.MouseEvent, componentId: string) => {
    e.stopPropagation();
    const component = placedComponents.find((c) => c.id === componentId);
    if (!component) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    setDragging({
      id: componentId,
      offsetX: e.clientX - rect.left - component.x,
      offsetY: e.clientY - rect.top - component.y,
    });
    onSelectComponent(componentId);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragging || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width - 100, e.clientX - rect.left - dragging.offsetX));
    const y = Math.max(0, Math.min(rect.height - 60, e.clientY - rect.top - dragging.offsetY));

    onPlacedComponentsChange(
      placedComponents.map((c) => (c.id === dragging.id ? { ...c, x, y } : c))
    );
  };

  const handleMouseUp = () => {
    setDragging(null);
  };

  return (
    <Card
      ref={canvasRef}
      className="relative bg-background border border-border min-h-[600px] cursor-default shadow-cad"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onClick={() => onSelectComponent(null)}
    >
      <div 
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: 'linear-gradient(to right, oklch(var(--border)) 1px, transparent 1px), linear-gradient(to bottom, oklch(var(--border)) 1px, transparent 1px)',
          backgroundSize: '20px 20px'
        }}
      />
      
      {placedComponents.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center space-y-2">
            <p className="text-muted-foreground font-medium">Panel Preview Area</p>
            <p className="text-sm text-muted-foreground">Drag and drop components here to design your panel layout</p>
          </div>
        </div>
      )}

      {placedComponents.map((component) => (
        <PlacedComponentNode
          key={component.id}
          component={component}
          isSelected={component.id === selectedComponentId}
          onMouseDown={(e) => handleMouseDown(e, component.id)}
        />
      ))}
    </Card>
  );
}
