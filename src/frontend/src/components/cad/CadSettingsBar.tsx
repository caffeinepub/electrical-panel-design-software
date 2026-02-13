import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Settings } from 'lucide-react';
import type { CadSettings } from '../../lib/cad/model';

interface CadSettingsBarProps {
  settings: CadSettings;
  onSettingsChange: (settings: CadSettings) => void;
}

export default function CadSettingsBar({ settings, onSettingsChange }: CadSettingsBarProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Settings className="h-4 w-4" />
          <span className="hidden sm:inline">Settings</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="space-y-4">
          <h4 className="font-medium text-sm">Canvas Settings</h4>

          <div className="flex items-center justify-between">
            <Label htmlFor="snap-to-grid" className="text-sm">
              Snap to Grid
            </Label>
            <Switch
              id="snap-to-grid"
              checked={settings.snapToGrid}
              onCheckedChange={(checked) =>
                onSettingsChange({ ...settings, snapToGrid: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="show-grid" className="text-sm">
              Show Grid
            </Label>
            <Switch
              id="show-grid"
              checked={settings.showGrid}
              onCheckedChange={(checked) =>
                onSettingsChange({ ...settings, showGrid: checked })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="grid-size" className="text-sm">
              Grid Size (mm)
            </Label>
            <Input
              id="grid-size"
              type="number"
              min="1"
              max="100"
              value={settings.gridSize}
              onChange={(e) =>
                onSettingsChange({
                  ...settings,
                  gridSize: parseInt(e.target.value) || 10,
                })
              }
            />
          </div>

          <div className="text-xs text-muted-foreground">
            <p>Grid size: {settings.gridSize} mm</p>
            <p>Snapping: {settings.snapToGrid ? 'Enabled' : 'Disabled'}</p>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
