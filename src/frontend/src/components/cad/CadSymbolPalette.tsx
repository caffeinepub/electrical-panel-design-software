import React from 'react';
import { ELECTRICAL_SYMBOLS } from '../../lib/cad/symbols';

export default function CadSymbolPalette() {
  const handleDragStart = (e: React.DragEvent, symbolId: string) => {
    e.dataTransfer.setData('symbolType', symbolId);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const categories = Array.from(new Set(ELECTRICAL_SYMBOLS.map((s) => s.category)));

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Symbols
      </h3>

      {categories.map((category) => (
        <div key={category} className="space-y-2">
          <h4 className="text-xs font-medium text-muted-foreground capitalize">
            {category}
          </h4>
          <div className="grid grid-cols-2 gap-2">
            {ELECTRICAL_SYMBOLS.filter((s) => s.category === category).map((symbol) => (
              <div
                key={symbol.id}
                draggable
                onDragStart={(e) => handleDragStart(e, symbol.id)}
                className="flex flex-col items-center justify-center p-3 border border-border rounded bg-card hover:bg-accent cursor-move transition-colors"
                title={symbol.name}
              >
                <div className="w-12 h-12 flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                    <div className="w-4 h-4 rounded-full bg-primary" />
                  </div>
                </div>
                <span className="text-xs mt-1 text-center">{symbol.name}</span>
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="text-xs text-muted-foreground">
        <p>Drag symbols onto the canvas</p>
      </div>
    </div>
  );
}
