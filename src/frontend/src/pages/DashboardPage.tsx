import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useGetProjects, useGetComponentsByProject } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import PanelCanvas2D from '../components/editor/PanelCanvas2D';
import ComponentPropertiesPanel from '../components/editor/ComponentPropertiesPanel';
import CalculationsPanel from '../components/editor/CalculationsPanel';
import { FolderOpen, Layers } from 'lucide-react';
import type { PlacedComponent } from '../types/layout';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const userId = identity?.getPrincipal();

  const { data: projects = [], isLoading: projectsLoading } = useGetProjects(userId!);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const { data: components = [] } = useGetComponentsByProject(selectedProjectId || 0);

  const [placedComponents, setPlacedComponents] = useState<PlacedComponent[]>([]);
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);

  const selectedComponent = placedComponents.find((c) => c.id === selectedComponentId);

  const handleProjectChange = (value: string) => {
    const projectId = parseInt(value, 10);
    setSelectedProjectId(projectId);
    setPlacedComponents([]);
    setSelectedComponentId(null);
  };

  const handleOpenInEditor = () => {
    if (selectedProjectId) {
      navigate({ to: '/projects/$projectId', params: { projectId: selectedProjectId.toString() } });
    }
  };

  if (projectsLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
          <p className="text-muted-foreground">Loading workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Project Selector Bar */}
      <div className="bg-card border-b border-border px-6 py-3 flex items-center gap-4">
        <div className="flex items-center gap-2 flex-1">
          <FolderOpen className="h-4 w-4 text-muted-foreground" />
          <Select value={selectedProjectId?.toString() || ''} onValueChange={handleProjectChange}>
            <SelectTrigger className="w-[300px] bg-background">
              <SelectValue placeholder="Select a project..." />
            </SelectTrigger>
            <SelectContent>
              {projects.length === 0 ? (
                <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                  No projects available
                </div>
              ) : (
                projects.map((project) => (
                  <SelectItem key={project.id} value={project.id.toString()}>
                    {project.name}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
          {selectedProjectId && (
            <Button variant="outline" size="sm" onClick={handleOpenInEditor}>
              Open in Editor
            </Button>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Layers className="h-3 w-3" />
          <span>{placedComponents.length} components</span>
        </div>
      </div>

      {/* Main Workspace */}
      {!selectedProjectId ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4 max-w-md">
            <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center">
              <FolderOpen className="h-8 w-8 text-muted-foreground" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold">Welcome to Panel Designer</h2>
              <p className="text-muted-foreground">
                Select a project from the dropdown above to start designing, or create a new project from the sidebar.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex overflow-hidden">
          {/* Center Panel Preview */}
          <div className="flex-1 p-6 overflow-auto">
            <PanelCanvas2D
              placedComponents={placedComponents}
              onPlacedComponentsChange={setPlacedComponents}
              selectedComponentId={selectedComponentId}
              onSelectComponent={setSelectedComponentId}
            />
          </div>

          {/* Right Properties Panel */}
          <div className="w-80 border-l border-border bg-card p-4 overflow-y-auto">
            <ComponentPropertiesPanel
              selectedComponent={selectedComponent}
              onUpdateComponent={(updated) => {
                setPlacedComponents((prev) =>
                  prev.map((c) => (c.id === updated.id ? updated : c))
                );
              }}
            />
          </div>
        </div>
      )}

      {/* Bottom Calculations Section */}
      {selectedProjectId && (
        <div className="h-64 border-t border-border bg-card overflow-y-auto">
          <div className="p-4">
            <CalculationsPanel components={components} />
          </div>
        </div>
      )}
    </div>
  );
}
