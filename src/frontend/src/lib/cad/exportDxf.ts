// DXF export functionality
import type { CadDrawing, CadEntity } from './model';

export function exportToDxf(drawing: CadDrawing, projectName: string): string {
  const dxf = generateDxfContent(drawing, projectName);
  return dxf;
}

function generateDxfContent(drawing: CadDrawing, projectName: string): string {
  const lines: string[] = [];

  // DXF Header
  lines.push('0', 'SECTION', '2', 'HEADER', '9', '$ACADVER', '1', 'AC1015', '0', 'ENDSEC');

  // Tables section
  lines.push('0', 'SECTION', '2', 'TABLES');

  // Layer table
  lines.push('0', 'TABLE', '2', 'LAYER', '70', drawing.layers.length.toString());

  drawing.layers.forEach((layer) => {
    if (layer.visible) {
      lines.push(
        '0',
        'LAYER',
        '2',
        layer.name,
        '70',
        '0',
        '62',
        '7', // White color
        '6',
        'CONTINUOUS'
      );
    }
  });

  lines.push('0', 'ENDTAB', '0', 'ENDSEC');

  // Entities section
  lines.push('0', 'SECTION', '2', 'ENTITIES');

  drawing.entities.forEach((entity) => {
    const layer = drawing.layers.find((l) => l.id === entity.layer);
    if (layer && layer.visible) {
      lines.push(...entityToDxf(entity));
    }
  });

  lines.push('0', 'ENDSEC');

  // End of file
  lines.push('0', 'EOF');

  return lines.join('\n');
}

function entityToDxf(entity: CadEntity): string[] {
  const lines: string[] = [];

  switch (entity.type) {
    case 'line':
      lines.push(
        '0',
        'LINE',
        '8',
        entity.layer,
        '10',
        entity.data.start.x.toFixed(6),
        '20',
        entity.data.start.y.toFixed(6),
        '30',
        '0.0',
        '11',
        entity.data.end.x.toFixed(6),
        '21',
        entity.data.end.y.toFixed(6),
        '31',
        '0.0'
      );
      break;

    case 'circle':
      lines.push(
        '0',
        'CIRCLE',
        '8',
        entity.layer,
        '10',
        entity.data.center.x.toFixed(6),
        '20',
        entity.data.center.y.toFixed(6),
        '30',
        '0.0',
        '40',
        entity.data.radius.toFixed(6)
      );
      break;

    case 'rectangle':
      // Convert rectangle to polyline
      const x = entity.data.x;
      const y = entity.data.y;
      const w = entity.data.width;
      const h = entity.data.height;

      lines.push(
        '0',
        'LWPOLYLINE',
        '8',
        entity.layer,
        '90',
        '4',
        '70',
        '1',
        '10',
        x.toFixed(6),
        '20',
        y.toFixed(6),
        '10',
        (x + w).toFixed(6),
        '20',
        y.toFixed(6),
        '10',
        (x + w).toFixed(6),
        '20',
        (y + h).toFixed(6),
        '10',
        x.toFixed(6),
        '20',
        (y + h).toFixed(6)
      );
      break;
  }

  return lines;
}

export function downloadDxf(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'application/dxf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
