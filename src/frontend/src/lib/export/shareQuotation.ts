export interface ShareQuotationResult {
  success: boolean;
  fallbackText?: string;
}

export async function shareQuotationPDF(
  documentBlob: Blob,
  projectName: string
): Promise<ShareQuotationResult> {
  const fileName = `${projectName.replace(/[^a-z0-9]/gi, '_')}_Quotation.html`;
  
  // Check if Web Share API with files is supported
  if (navigator.share && navigator.canShare) {
    try {
      const file = new File([documentBlob], fileName, { type: 'text/html' });
      
      // Check if we can share files
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${projectName} - Madhavi Electrical Solutions Quotation`,
          text: `Quotation for ${projectName} from Madhavi Electrical Solutions`,
          files: [file],
        });
        return { success: true };
      }
    } catch (error: any) {
      // User cancelled or error occurred
      if (error.name === 'AbortError') {
        return { success: false };
      }
      console.warn('Web Share API failed:', error);
    }
  }

  // Fallback: return text for clipboard
  const fallbackText = generateShareText(projectName);
  return {
    success: false,
    fallbackText,
  };
}

function generateShareText(projectName: string): string {
  return `Electrical Panel Design Quotation - Madhavi Electrical Solutions

Project: ${projectName}
Generated: ${new Date().toLocaleDateString('en-IN')}

Please find the attached document for the electrical panel design project.
Open the HTML file in your browser and use Print > Save as PDF to create a PDF version.

For questions or clarifications, please contact Madhavi Electrical Solutions.`;
}

export function downloadPDF(documentBlob: Blob, fileName: string): void {
  const url = URL.createObjectURL(documentBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}
