// PDF export functionality
import type { CadDrawing } from './model';

export async function exportToPdf(drawing: CadDrawing, projectName: string): Promise<Blob> {
  try {
    // Create a simple text-based PDF representation
    // In a production app, you would use a library like jsPDF with canvas support
    const content = generatePdfContent(drawing, projectName);
    const blob = new Blob([content], { type: 'application/pdf' });
    return blob;
  } catch (error) {
    throw new Error('Failed to export PDF: ' + (error as Error).message);
  }
}

function generatePdfContent(drawing: CadDrawing, projectName: string): string {
  // Simplified PDF generation - in production use jsPDF
  const lines = [
    '%PDF-1.4',
    '1 0 obj',
    '<< /Type /Catalog /Pages 2 0 R >>',
    'endobj',
    '2 0 obj',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    'endobj',
    '3 0 obj',
    '<< /Type /Page /Parent 2 0 R /Resources 4 0 R /MediaBox [0 0 612 792] /Contents 5 0 R >>',
    'endobj',
    '4 0 obj',
    '<< /Font << /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> >> >>',
    'endobj',
    '5 0 obj',
    '<< /Length 100 >>',
    'stream',
    'BT',
    '/F1 12 Tf',
    '50 750 Td',
    `(${projectName} - CAD Drawing) Tj`,
    '0 -20 Td',
    `(Entities: ${drawing.entities.length}) Tj`,
    '0 -20 Td',
    `(Layers: ${drawing.layers.length}) Tj`,
    'ET',
    'endstream',
    'endobj',
    'xref',
    '0 6',
    '0000000000 65535 f',
    '0000000009 00000 n',
    '0000000058 00000 n',
    '0000000115 00000 n',
    '0000000214 00000 n',
    '0000000304 00000 n',
    'trailer',
    '<< /Size 6 /Root 1 0 R >>',
    'startxref',
    '450',
    '%%EOF',
  ];
  return lines.join('\n');
}

export function downloadPdf(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
