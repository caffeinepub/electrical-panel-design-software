import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings } from 'lucide-react';
import type { PlacedComponent } from '../../types/layout';

interface ComponentPropertiesPanelProps {
  selectedComponent: PlacedComponent | undefined;
  onUpdateComponent: (component: PlacedComponent) => void;
}

export default function ComponentPropertiesPanel({
  selectedComponent,
}: ComponentPropertiesPanelProps) {
  if (!selectedComponent) {
    return (
      <Card className="h-fit bg-card">
        <CardHeader className="border-b border-border">
          <CardTitle className="text-base flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Properties
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground text-center py-8">
            Select a component to view properties
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-fit bg-card">
      <CardHeader className="border-b border-border">
        <CardTitle className="text-base flex items-center gap-2">
          <Settings className="h-4 w-4" />
          Properties
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4 space-y-4">
        <div className="space-y-1">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Component</div>
          <div className="text-sm font-medium">{selectedComponent.label}</div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">X Position</div>
            <div className="text-sm font-mono bg-muted/50 px-2 py-1 rounded">{Math.round(selectedComponent.x)}px</div>
          </div>
          <div className="space-y-1">
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Y Position</div>
            <div className="text-sm font-mono bg-muted/50 px-2 py-1 rounded">{Math.round(selectedComponent.y)}px</div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Width</div>
            <div className="text-sm font-mono bg-muted/50 px-2 py-1 rounded">{selectedComponent.width}px</div>
          </div>
          <div className="space-y-1">
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Height</div>
            <div className="text-sm font-mono bg-muted/50 px-2 py-1 rounded">{selectedComponent.height}px</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
