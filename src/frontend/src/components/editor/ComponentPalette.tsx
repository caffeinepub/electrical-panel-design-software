import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { componentCatalog } from '../../lib/componentCatalog';
import { useState } from 'react';
import AddComponentDialog from './AddComponentDialog';
import type { ComponentDefinition } from '../../lib/componentCatalog';

interface ComponentPaletteProps {
  projectId: number;
}

export default function ComponentPalette({ projectId }: ComponentPaletteProps) {
  const [selectedDef, setSelectedDef] = useState<ComponentDefinition | null>(null);

  return (
    <>
      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="text-lg">Components</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {componentCatalog.map((def) => (
            <Button
              key={def.type}
              variant="outline"
              className="w-full justify-start gap-3 h-auto py-3"
              onClick={() => setSelectedDef(def)}
            >
              <span className="text-2xl">{def.icon}</span>
              <div className="flex-1 text-left">
                <div className="font-medium">{def.label}</div>
                <div className="text-xs text-muted-foreground">
                  {def.defaultRating ? `${def.defaultRating}A` : `${def.defaultSize}mm`}
                </div>
              </div>
              <Plus className="h-4 w-4" />
            </Button>
          ))}
        </CardContent>
      </Card>

      {selectedDef && (
        <AddComponentDialog
          open={!!selectedDef}
          onOpenChange={(open) => !open && setSelectedDef(null)}
          componentDef={selectedDef}
          projectId={projectId}
        />
      )}
    </>
  );
}
