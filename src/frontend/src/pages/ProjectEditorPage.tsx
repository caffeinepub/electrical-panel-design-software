import { useParams } from '@tanstack/react-router';
import { useGetProjectById, useGetComponentsByProject, useGetCadData, useSaveCadData } from '../hooks/useQueries';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LayoutGrid, GitBranch, Package, Calculator, FileDown, User, Pencil } from 'lucide-react';
import ComponentPalette from '../components/editor/ComponentPalette';
import PanelCanvas2D from '../components/editor/PanelCanvas2D';
import ComponentPropertiesPanel from '../components/editor/ComponentPropertiesPanel';
import SldView from '../components/editor/SldView';
import BomTable from '../components/editor/BomTable';
import CalculationsPanel from '../components/editor/CalculationsPanel';
import CostSummaryPanel from '../components/editor/CostSummaryPanel';
import ExportPanel from '../components/editor/ExportPanel';
import ClientDetailsForm from '../components/editor/ClientDetailsForm';
import CadWorkspace from '../components/cad/CadWorkspace';
import { useState, useRef, useEffect } from 'react';
import type { PlacedComponent } from '../types/layout';
import type { CadDrawing } from '../lib/cad/model';
import { createEmptyDrawing } from '../lib/cad/model';
import { serializeDrawing, deserializeDrawing } from '../lib/cad/persistence';
import { toast } from 'sonner';

export default function ProjectEditorPage() {
  const { projectId } = useParams({ from: '/layout/projects/$projectId' });
  const projectIdNum = parseInt(projectId, 10);

  const { data: project, isLoading: projectLoading } = useGetProjectById(projectIdNum);
  const { data: components = [], isLoading: componentsLoading } = useGetComponentsByProject(projectIdNum);
  const { data: cadData, isLoading: cadDataLoading } = useGetCadData(projectIdNum);
  const saveCadMutation = useSaveCadData();

  const [placedComponents, setPlacedComponents] = useState<PlacedComponent[]>([]);
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);
  const [cadDrawing, setCadDrawing] = useState<CadDrawing>(createEmptyDrawing());
  const sldSvgRef = useRef<SVGSVGElement | null>(null);

  const selectedComponent = placedComponents.find((c) => c.id === selectedComponentId);

  // Load CAD data when available
  useEffect(() => {
    if (cadData) {
      const emptyDrawing = createEmptyDrawing();
      const loadedDrawing = deserializeDrawing(cadData, emptyDrawing);
      setCadDrawing(loadedDrawing);
    }
  }, [cadData]);

  // Auto-save CAD data with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (cadDrawing.entities.length > 0 || cadDrawing.layers.length > 1) {
        const serialized = serializeDrawing(cadDrawing);
        saveCadMutation.mutate(
          { projectId: projectIdNum, cadData: serialized },
          {
            onError: (error) => {
              toast.error('Failed to save CAD drawing: ' + error.message);
            },
          }
        );
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [cadDrawing, projectIdNum]);

  if (projectLoading || componentsLoading || cadDataLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
          <p className="text-muted-foreground">Loading project...</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Project not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">{project.name}</h1>
        <p className="text-muted-foreground">Design and configure your electrical panel</p>
      </div>

      <Tabs defaultValue="cad" className="space-y-6">
        <TabsList className="grid w-full grid-cols-7 lg:w-auto lg:inline-grid">
          <TabsTrigger value="cad" className="gap-2">
            <Pencil className="h-4 w-4" />
            <span className="hidden sm:inline">CAD</span>
          </TabsTrigger>
          <TabsTrigger value="layout" className="gap-2">
            <LayoutGrid className="h-4 w-4" />
            <span className="hidden sm:inline">Layout</span>
          </TabsTrigger>
          <TabsTrigger value="client" className="gap-2">
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">Client</span>
          </TabsTrigger>
          <TabsTrigger value="sld" className="gap-2">
            <GitBranch className="h-4 w-4" />
            <span className="hidden sm:inline">SLD</span>
          </TabsTrigger>
          <TabsTrigger value="bom" className="gap-2">
            <Package className="h-4 w-4" />
            <span className="hidden sm:inline">BOM</span>
          </TabsTrigger>
          <TabsTrigger value="calculations" className="gap-2">
            <Calculator className="h-4 w-4" />
            <span className="hidden sm:inline">Calculations</span>
          </TabsTrigger>
          <TabsTrigger value="export" className="gap-2">
            <FileDown className="h-4 w-4" />
            <span className="hidden sm:inline">Export</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="cad">
          <CadWorkspace
            projectId={projectIdNum}
            initialDrawing={cadDrawing}
            onDrawingChange={setCadDrawing}
          />
        </TabsContent>

        <TabsContent value="layout" className="space-y-6">
          <div className="grid lg:grid-cols-[280px_1fr_320px] gap-6">
            <ComponentPalette projectId={projectIdNum} />
            <PanelCanvas2D
              placedComponents={placedComponents}
              onPlacedComponentsChange={setPlacedComponents}
              selectedComponentId={selectedComponentId}
              onSelectComponent={setSelectedComponentId}
            />
            <ComponentPropertiesPanel
              selectedComponent={selectedComponent}
              onUpdateComponent={(updated) => {
                setPlacedComponents((prev) =>
                  prev.map((c) => (c.id === updated.id ? updated : c))
                );
              }}
            />
          </div>
        </TabsContent>

        <TabsContent value="client">
          <ClientDetailsForm projectId={projectIdNum} />
        </TabsContent>

        <TabsContent value="sld">
          <SldView ref={sldSvgRef} components={components} placedComponents={placedComponents} />
        </TabsContent>

        <TabsContent value="bom">
          <BomTable projectId={projectIdNum} />
        </TabsContent>

        <TabsContent value="calculations" className="space-y-6">
          <CalculationsPanel components={components} />
          <CostSummaryPanel projectId={projectIdNum} />
        </TabsContent>

        <TabsContent value="export">
          <ExportPanel
            project={project}
            components={components}
            placedComponents={placedComponents}
            projectId={projectIdNum}
            sldSvgRef={sldSvgRef}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
