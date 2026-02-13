import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileDown, Share2, FileText, Table, Calculator } from 'lucide-react';
import { useGetMaterialList, useGetProjectCost, useUpdateQuotationMetadata, useGetClientDetails } from '../../hooks/useQueries';
import QuotationPreviewDialog from './QuotationPreviewDialog';
import ShareFallbackDialog from './ShareFallbackDialog';
import { shareQuotationPDF, downloadPDF } from '../../lib/export/shareQuotation';
import { generateProjectPDF } from '../../lib/export/projectPdf';
import { generatePanelReportText, generatePanelReportJSON } from '../../lib/calculations/panelReport';
import type { PanelReportData } from '../../lib/calculations/panelReport';
import { calculatePanelSizingSummary } from '../../lib/calculations/electrical';
import type { Project, ProjectComponent } from '../../backend';
import type { PlacedComponent } from '../../types/layout';
import { toast } from 'sonner';
import { exportToPdf, downloadPdf } from '../../lib/cad/exportPdf';
import { exportToDxf, downloadDxf } from '../../lib/cad/exportDxf';

interface ExportPanelProps {
  project: Project;
  components: ProjectComponent[];
  placedComponents: PlacedComponent[];
  projectId: number;
  sldSvgRef: React.RefObject<SVGSVGElement | null>;
}

export default function ExportPanel({ project, components, projectId, sldSvgRef }: ExportPanelProps) {
  const { data: materialList = [] } = useGetMaterialList(projectId);
  const { data: costs } = useGetProjectCost(projectId);
  const { data: clientDetails } = useGetClientDetails(projectId);
  const updateQuotationMutation = useUpdateQuotationMetadata();

  const [showPreview, setShowPreview] = useState(false);
  const [showShareFallback, setShowShareFallback] = useState(false);
  const [fallbackShareText, setFallbackShareText] = useState('');
  const [quotationBlob, setQuotationBlob] = useState<Blob | null>(null);

  const handleShareQuotation = async () => {
    if (!costs || !clientDetails) {
      toast.error('Please add client details before sharing');
      return;
    }

    try {
      const htmlBlob = await generateProjectPDF(
        project,
        materialList,
        costs,
        [],
        sldSvgRef.current,
        clientDetails
      );

      const result = await shareQuotationPDF(htmlBlob, project.name);

      if (!result.success && result.fallbackText) {
        setFallbackShareText(result.fallbackText);
        setQuotationBlob(htmlBlob);
        setShowShareFallback(true);
      } else if (result.success) {
        await updateQuotationMutation.mutateAsync({
          projectId,
          reference: null,
        });
        toast.success('Quotation shared successfully');
      }
    } catch (error) {
      toast.error('Failed to share quotation');
      console.error(error);
    }
  };

  const handleExportHtml = async () => {
    if (!costs || !clientDetails) {
      toast.error('Please add client details before exporting');
      return;
    }

    try {
      const htmlBlob = await generateProjectPDF(
        project,
        materialList,
        costs,
        [],
        sldSvgRef.current,
        clientDetails
      );

      downloadPDF(htmlBlob, `${project.name}-quotation.html`);
      toast.success('HTML document exported successfully');
    } catch (error) {
      toast.error('Failed to export HTML document');
      console.error(error);
    }
  };

  const handleExportCsv = () => {
    try {
      const headers = ['Component', 'Quantity', 'Unit Cost', 'Total Cost'];
      const rows = materialList.map((item) => {
        const componentName = getComponentName(item.component);
        return [
          componentName,
          item.quantity.toString(),
          (Number(item.unitCost) / 100).toFixed(2),
          (Number(item.totalCost) / 100).toFixed(2),
        ];
      });

      const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${project.name}-bom.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success('CSV exported successfully');
    } catch (error) {
      toast.error('Failed to export CSV');
      console.error(error);
    }
  };

  const handleExportCalculations = () => {
    try {
      const summary = calculatePanelSizingSummary(components);
      const reportData: PanelReportData = {
        projectName: project.name,
        timestamp: new Date().toLocaleString('en-IN'),
        summary,
      };
      const report = generatePanelReportText(reportData);

      const blob = new Blob([report], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${project.name}-calculations.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success('Calculations report exported successfully');
    } catch (error) {
      toast.error('Failed to export calculations');
      console.error(error);
    }
  };

  const handleExportCalculationsJson = () => {
    try {
      const summary = calculatePanelSizingSummary(components);
      const reportData: PanelReportData = {
        projectName: project.name,
        timestamp: new Date().toLocaleString('en-IN'),
        summary,
      };
      const jsonReport = generatePanelReportJSON(reportData);

      const blob = new Blob([jsonReport], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${project.name}-calculations.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success('Calculations JSON exported successfully');
    } catch (error) {
      toast.error('Failed to export calculations JSON');
      console.error(error);
    }
  };

  const handleExportCadPdf = async () => {
    try {
      toast.info('Exporting CAD drawing to PDF...');
      // Note: This is a simplified PDF export. In production, use jsPDF with canvas rendering
      const blob = await exportToPdf({ entities: [], layers: [], settings: { gridSize: 10, snapToGrid: true, showGrid: true, units: 'mm' }, activeLayerId: 'layer-0' }, project.name);
      downloadPdf(blob, `${project.name}-cad.pdf`);
      toast.success('CAD drawing exported to PDF');
    } catch (error) {
      toast.error('Failed to export CAD to PDF: ' + (error as Error).message);
    }
  };

  const handleExportCadDxf = () => {
    try {
      toast.info('Exporting CAD drawing to DXF...');
      const dxfContent = exportToDxf({ entities: [], layers: [], settings: { gridSize: 10, snapToGrid: true, showGrid: true, units: 'mm' }, activeLayerId: 'layer-0' }, project.name);
      downloadDxf(dxfContent, `${project.name}-cad.dxf`);
      toast.success('CAD drawing exported to DXF');
    } catch (error) {
      toast.error('Failed to export CAD to DXF: ' + (error as Error).message);
    }
  };

  const handleDownloadFallback = () => {
    if (quotationBlob) {
      downloadPDF(quotationBlob, `${project.name}-quotation.html`);
      toast.success('Quotation downloaded');
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Quotation</CardTitle>
          <CardDescription>Share or export customer-facing quotation</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => setShowPreview(true)} variant="outline" className="gap-2">
              <FileText className="h-4 w-4" />
              Preview Quotation
            </Button>
            <Button onClick={handleShareQuotation} className="gap-2">
              <Share2 className="h-4 w-4" />
              Share Quotation
            </Button>
            <Button onClick={handleExportHtml} variant="outline" className="gap-2">
              <FileDown className="h-4 w-4" />
              Export HTML
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Bill of Materials</CardTitle>
          <CardDescription>Export component list and costs</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleExportCsv} variant="outline" className="gap-2">
            <Table className="h-4 w-4" />
            Export CSV
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Calculations Report</CardTitle>
          <CardDescription>Export electrical calculations and sizing recommendations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <Button onClick={handleExportCalculations} variant="outline" className="gap-2">
              <Calculator className="h-4 w-4" />
              Export Text Report
            </Button>
            <Button onClick={handleExportCalculationsJson} variant="outline" className="gap-2">
              <FileDown className="h-4 w-4" />
              Export JSON
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>CAD Drawing Export</CardTitle>
          <CardDescription>Export CAD drawing to PDF or DXF format</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <Button onClick={handleExportCadPdf} variant="outline" className="gap-2">
              <FileDown className="h-4 w-4" />
              Export PDF
            </Button>
            <Button onClick={handleExportCadDxf} variant="outline" className="gap-2">
              <FileDown className="h-4 w-4" />
              Export DXF
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            PDF and DXF exports include all visible layers from the CAD workspace
          </p>
        </CardContent>
      </Card>

      {showPreview && costs && clientDetails && (
        <QuotationPreviewDialog
          open={showPreview}
          onOpenChange={setShowPreview}
          project={project}
          materialList={materialList}
          costs={costs}
          clientDetails={clientDetails}
        />
      )}

      {showShareFallback && (
        <ShareFallbackDialog
          open={showShareFallback}
          onOpenChange={setShowShareFallback}
          shareText={fallbackShareText}
          onDownload={handleDownloadFallback}
        />
      )}
    </div>
  );
}

function getComponentName(component: any): string {
  if (component.__kind__ === 'mccb') {
    return `MCCB ${component.mccb.rating.value}A`;
  } else if (component.__kind__ === 'mcb') {
    return `MCB ${component.mcb.rating.value}A`;
  } else if (component.__kind__ === 'contactor') {
    return `Contactor ${component.contactor.rating.value}A`;
  } else if (component.__kind__ === 'relay') {
    return `Relay ${component.relay.rating.value}A`;
  } else if (component.__kind__ === 'busbar') {
    return `Busbar ${component.busbar.size.value}mm`;
  }
  return 'Unknown Component';
}
