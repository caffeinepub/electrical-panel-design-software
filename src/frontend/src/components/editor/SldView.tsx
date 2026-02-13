import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GitBranch } from 'lucide-react';
import type { ProjectComponent } from '../../backend';
import type { PlacedComponent } from '../../types/layout';
import { getComponentLabel } from '../../lib/componentCatalog';
import { forwardRef } from 'react';

interface SldViewProps {
  components: ProjectComponent[];
  placedComponents: PlacedComponent[];
}

const SldView = forwardRef<SVGSVGElement, SldViewProps>(({ components }, ref) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GitBranch className="h-5 w-5" />
          Single Line Diagram
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="bg-accent/5 border-2 border-dashed border-border rounded-lg p-8 min-h-[500px]">
          {components.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-muted-foreground">Add components to generate SLD</p>
            </div>
          ) : (
            <svg ref={ref} width="100%" height="500" className="mx-auto" id="sld-diagram">
              <defs>
                <marker
                  id="arrowhead"
                  markerWidth="10"
                  markerHeight="10"
                  refX="9"
                  refY="3"
                  orient="auto"
                >
                  <polygon points="0 0, 10 3, 0 6" fill="oklch(var(--foreground))" />
                </marker>
              </defs>
              
              {components.map((comp, idx) => {
                const y = 50 + idx * 80;
                return (
                  <g key={idx}>
                    <line
                      x1="50"
                      y1={y}
                      x2="150"
                      y2={y}
                      stroke="oklch(var(--foreground))"
                      strokeWidth="2"
                      markerEnd="url(#arrowhead)"
                    />
                    <rect
                      x="160"
                      y={y - 20}
                      width="120"
                      height="40"
                      fill="oklch(var(--card))"
                      stroke="oklch(var(--border))"
                      strokeWidth="2"
                      rx="4"
                    />
                    <text
                      x="220"
                      y={y + 5}
                      textAnchor="middle"
                      fill="oklch(var(--foreground))"
                      fontSize="14"
                      fontWeight="500"
                    >
                      {getComponentLabel(comp.componentType)}
                    </text>
                    <line
                      x1="280"
                      y1={y}
                      x2="350"
                      y2={y}
                      stroke="oklch(var(--foreground))"
                      strokeWidth="2"
                    />
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      </CardContent>
    </Card>
  );
});

SldView.displayName = 'SldView';

export default SldView;
