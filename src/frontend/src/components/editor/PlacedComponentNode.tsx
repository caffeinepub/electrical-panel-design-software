import type { PlacedComponent } from '../../types/layout';

interface PlacedComponentNodeProps {
  component: PlacedComponent;
  isSelected: boolean;
  onMouseDown: (e: React.MouseEvent) => void;
}

export default function PlacedComponentNode({ component, isSelected, onMouseDown }: PlacedComponentNodeProps) {
  return (
    <div
      className={`absolute cursor-move select-none transition-all ${
        isSelected ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''
      }`}
      style={{
        left: component.x,
        top: component.y,
        width: component.width,
        height: component.height,
      }}
      onMouseDown={onMouseDown}
    >
      <div className="h-full rounded-lg bg-card border-2 border-border hover:border-primary/50 transition-colors flex items-center justify-center p-2 shadow-lg">
        <div className="text-center">
          <div className="text-xs font-medium truncate">{component.label}</div>
        </div>
      </div>
    </div>
  );
}
