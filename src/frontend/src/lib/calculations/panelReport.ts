import type { PanelSizingSummary } from './electrical';

export interface PanelReportData {
  projectName: string;
  timestamp: string;
  summary: PanelSizingSummary;
}

export function generatePanelReportText(data: PanelReportData): string {
  const { projectName, timestamp, summary } = data;

  const lines: string[] = [];
  lines.push('='.repeat(60));
  lines.push('ELECTRICAL PANEL DESIGN CALCULATION SUMMARY');
  lines.push('='.repeat(60));
  lines.push('');
  lines.push(`Project Name: ${projectName}`);
  lines.push(`Generated: ${timestamp}`);
  lines.push('');
  lines.push('-'.repeat(60));
  lines.push('LOAD CALCULATIONS');
  lines.push('-'.repeat(60));
  lines.push(`Total Load: ${summary.totalLoadKW.toFixed(2)} kW`);
  lines.push(`Total Current: ${summary.totalLoadAmperes.toFixed(2)} A`);
  lines.push(`Safety Margin Factor: ${summary.safetyFactor}x (25%)`);
  lines.push(`Current with Safety Margin: ${summary.safetyMarginAmperes.toFixed(2)} A`);
  lines.push('');
  lines.push('-'.repeat(60));
  lines.push('EQUIPMENT SIZING RECOMMENDATIONS');
  lines.push('-'.repeat(60));
  lines.push('');
  lines.push('MCCB (Molded Case Circuit Breaker):');
  lines.push(`  Recommended Rating: ${summary.mccb.rating} A`);
  lines.push(`  Status: ${summary.mccb.isValid ? 'Valid' : 'Review Required - Exceeds Standard Ratings'}`);
  lines.push('');
  lines.push('Busbar:');
  lines.push(`  Recommended Size: ${summary.busbar.recommendedSize} mm²`);
  lines.push(`  Status: ${summary.busbar.isValid ? 'Valid' : 'Review Required - Exceeds Standard Sizes'}`);
  lines.push('');
  lines.push('Cable:');
  lines.push(`  Recommended Size: ${summary.cable.size} mm²`);
  lines.push(`  Status: ${summary.cable.isValid ? 'Valid' : 'Review Required - Exceeds Standard Sizes'}`);
  lines.push('');
  lines.push('-'.repeat(60));
  lines.push('NOTES');
  lines.push('-'.repeat(60));
  lines.push('- Calculations based on 3-phase 400V system');
  lines.push('- Power factor: 0.85');
  lines.push('- Safety margin: 25% applied to all sizing recommendations');
  lines.push('- Verify local electrical codes and standards');
  lines.push('- Professional review recommended before implementation');
  lines.push('');
  lines.push('='.repeat(60));
  lines.push('END OF REPORT');
  lines.push('='.repeat(60));

  return lines.join('\n');
}

export function generatePanelReportJSON(data: PanelReportData): string {
  const reportObject = {
    projectName: data.projectName,
    timestamp: data.timestamp,
    calculations: {
      totalLoad: {
        kW: Number(data.summary.totalLoadKW.toFixed(2)),
        amperes: Number(data.summary.totalLoadAmperes.toFixed(2)),
      },
      safetyMargin: {
        factor: data.summary.safetyFactor,
        percentage: '25%',
        amperes: Number(data.summary.safetyMarginAmperes.toFixed(2)),
      },
    },
    recommendations: {
      mccb: {
        rating: data.summary.mccb.rating,
        unit: 'A',
        status: data.summary.mccb.isValid ? 'Valid' : 'Review Required',
      },
      busbar: {
        size: data.summary.busbar.recommendedSize,
        unit: 'mm²',
        status: data.summary.busbar.isValid ? 'Valid' : 'Review Required',
      },
      cable: {
        size: data.summary.cable.size,
        unit: 'mm²',
        status: data.summary.cable.isValid ? 'Valid' : 'Review Required',
      },
    },
    notes: [
      'Calculations based on 3-phase 400V system',
      'Power factor: 0.85',
      'Safety margin: 25% applied to all sizing recommendations',
      'Verify local electrical codes and standards',
      'Professional review recommended before implementation',
    ],
  };

  return JSON.stringify(reportObject, null, 2);
}
