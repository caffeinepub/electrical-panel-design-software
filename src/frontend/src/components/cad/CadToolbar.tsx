import React from 'react';
import { Button } from '@/components/ui/button';
import { MousePointer2, Hand, Minus, Square, Circle, Ruler, Move, Copy, RotateCw, Trash2 } from 'lucide-react';
import type { ToolMode } from '../../lib/cad/tools';
import { getToolLabel } from '../../lib/cad/tools';

interface CadToolbarProps {
  toolMode: ToolMode;
  onToolChange: (mode: ToolMode) => void;
}

export default function CadToolbar({ toolMode, onToolChange }: CadToolbarProps) {
  const tools: { mode: ToolMode; icon: React.ReactNode; label: string }[] = [
    { mode: 'select', icon: <MousePointer2 className="h-4 w-4" />, label: 'Select' },
    { mode: 'pan', icon: <Hand className="h-4 w-4" />, label: 'Pan' },
    { mode: 'line', icon: <Minus className="h-4 w-4" />, label: 'Line' },
    { mode: 'rectangle', icon: <Square className="h-4 w-4" />, label: 'Rectangle' },
    { mode: 'circle', icon: <Circle className="h-4 w-4" />, label: 'Circle' },
    { mode: 'arc', icon: <Circle className="h-4 w-4" />, label: 'Arc' },
    { mode: 'dimension', icon: <Ruler className="h-4 w-4" />, label: 'Dimension' },
    { mode: 'move', icon: <Move className="h-4 w-4" />, label: 'Move' },
    { mode: 'copy', icon: <Copy className="h-4 w-4" />, label: 'Copy' },
    { mode: 'rotate', icon: <RotateCw className="h-4 w-4" />, label: 'Rotate' },
    { mode: 'delete', icon: <Trash2 className="h-4 w-4" />, label: 'Delete' },
  ];

  return (
    <div className="flex items-center gap-1 bg-card border border-border rounded-md p-1">
      {tools.map((tool) => (
        <Button
          key={tool.mode}
          variant={toolMode === tool.mode ? 'default' : 'ghost'}
          size="sm"
          onClick={() => onToolChange(tool.mode)}
          className="gap-2"
          title={tool.label}
        >
          {tool.icon}
          <span className="hidden sm:inline">{tool.label}</span>
        </Button>
      ))}
    </div>
  );
}
