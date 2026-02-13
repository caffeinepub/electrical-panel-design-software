import type { Project, MaterialListItem, ProjectCosts, ClientDetails } from '../../backend';
import type { PlacedComponent } from '../../types/layout';

export async function generateProjectPDF(
  project: Project,
  materialList: MaterialListItem[],
  costs: ProjectCosts,
  placedComponents: PlacedComponent[],
  sldSvg: SVGSVGElement | null,
  clientDetails: ClientDetails | null
): Promise<Blob> {
  const formatCurrency = (amount: bigint) => {
    return `₹${(Number(amount) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatComponentType = (item: MaterialListItem) => {
    const comp = item.component;
    if ('mccb' in comp) return `MCCB ${comp.mccb.rating.value}A`;
    if ('mcb' in comp) return `MCB ${comp.mcb.rating.value}A`;
    if ('contactor' in comp) return `Contactor ${comp.contactor.rating.value}A`;
    if ('relay' in comp) return `Relay ${comp.relay.rating.value}A`;
    if ('busbar' in comp) return `Busbar ${comp.busbar.size.value}mm`;
    return 'Unknown';
  };

  let sldImageData = '';
  if (sldSvg) {
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(sldSvg);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml' });
    sldImageData = URL.createObjectURL(svgBlob);
  }

  const subtotal = costs.componentTotal;
  const gstRate = Number(project.gstRate);
  const gstAmount = costs.gstAmount;
  const grandTotal = costs.grandTotal;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${project.name} - Madhavi Electrical Solutions</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333;
      background: #fff;
      padding: 40px;
      position: relative;
    }
    
    /* Watermark */
    body::before {
      content: 'Madhavi Electrical Solutions';
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(-45deg);
      font-size: 80px;
      font-weight: bold;
      color: rgba(0, 0, 0, 0.03);
      z-index: -1;
      white-space: nowrap;
      pointer-events: none;
    }
    
    .container {
      max-width: 900px;
      margin: 0 auto;
      background: white;
      position: relative;
      z-index: 1;
    }
    
    .header {
      display: flex;
      align-items: center;
      gap: 20px;
      padding-bottom: 20px;
      border-bottom: 3px solid #2563eb;
      margin-bottom: 30px;
    }
    
    .header img {
      height: 80px;
      object-fit: contain;
    }
    
    .header-text h1 {
      font-size: 28px;
      color: #1e40af;
      margin-bottom: 5px;
    }
    
    .header-text p {
      color: #666;
      font-size: 14px;
    }
    
    .info-section {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 30px;
      margin-bottom: 30px;
    }
    
    .info-block h3 {
      font-size: 12px;
      text-transform: uppercase;
      color: #666;
      margin-bottom: 10px;
      font-weight: 600;
    }
    
    .info-block p {
      margin-bottom: 5px;
      font-size: 14px;
    }
    
    .info-block .highlight {
      font-size: 18px;
      font-weight: bold;
      color: #1e40af;
    }
    
    .section-title {
      font-size: 18px;
      font-weight: bold;
      color: #1e40af;
      margin: 30px 0 15px;
      padding-bottom: 8px;
      border-bottom: 2px solid #e5e7eb;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20px;
    }
    
    thead {
      background: #f3f4f6;
    }
    
    th {
      text-align: left;
      padding: 12px;
      font-size: 12px;
      text-transform: uppercase;
      color: #666;
      font-weight: 600;
    }
    
    th.text-right, td.text-right {
      text-align: right;
    }
    
    td {
      padding: 12px;
      border-bottom: 1px solid #e5e7eb;
      font-size: 14px;
    }
    
    tbody tr:hover {
      background: #f9fafb;
    }
    
    .cost-summary {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
    
    .cost-summary-table {
      width: 350px;
    }
    
    .cost-summary-table td {
      padding: 8px 12px;
      border: none;
    }
    
    .cost-summary-table .total-row {
      border-top: 2px solid #1e40af;
      font-weight: bold;
      font-size: 16px;
      color: #1e40af;
    }
    
    .sld-image {
      max-width: 100%;
      height: auto;
      border: 1px solid #e5e7eb;
      border-radius: 4px;
      margin: 20px 0;
    }
    
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 2px solid #e5e7eb;
      font-size: 12px;
      color: #666;
    }
    
    .footer p {
      margin-bottom: 8px;
    }
    
    @media print {
      body {
        padding: 20px;
      }
      
      body::before {
        font-size: 100px;
        opacity: 0.05;
      }
      
      .container {
        max-width: 100%;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- Header -->
    <div class="header">
      <img src="/assets/generated/madhavi-electrical-solutions-logo-lockup.dim_1400x400.png" alt="Madhavi Electrical Solutions">
    </div>
    
    <!-- Project & Client Info -->
    <div class="info-section">
      <div class="info-block">
        <h3>Project</h3>
        <p class="highlight">${project.name}</p>
        <p>Date: ${new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>
      
      <div class="info-block">
        <h3>Bill To</h3>
        ${clientDetails ? `
          <p><strong>${clientDetails.name}</strong></p>
          ${clientDetails.address ? `<p>${clientDetails.address}</p>` : ''}
          ${clientDetails.phone ? `<p>Phone: ${clientDetails.phone}</p>` : ''}
          ${clientDetails.email ? `<p>Email: ${clientDetails.email}</p>` : ''}
        ` : '<p><em>No client details provided</em></p>'}
      </div>
    </div>
    
    <!-- Bill of Materials -->
    <h2 class="section-title">Bill of Materials</h2>
    <table>
      <thead>
        <tr>
          <th>Description</th>
          <th class="text-right">Quantity</th>
          <th class="text-right">Unit Price</th>
          <th class="text-right">Total</th>
        </tr>
      </thead>
      <tbody>
        ${materialList.map(item => `
          <tr>
            <td>${formatComponentType(item)}</td>
            <td class="text-right">${item.quantity}</td>
            <td class="text-right">${formatCurrency(item.unitCost)}</td>
            <td class="text-right">${formatCurrency(item.totalCost)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
    
    <!-- Cost Summary -->
    <div class="cost-summary">
      <table class="cost-summary-table">
        <tr>
          <td>Subtotal:</td>
          <td class="text-right">${formatCurrency(subtotal)}</td>
        </tr>
        <tr>
          <td>GST (${gstRate}%):</td>
          <td class="text-right">${formatCurrency(gstAmount)}</td>
        </tr>
        <tr class="total-row">
          <td>Grand Total:</td>
          <td class="text-right">${formatCurrency(grandTotal)}</td>
        </tr>
      </table>
    </div>
    
    ${sldImageData ? `
      <h2 class="section-title">Single Line Diagram</h2>
      <img src="${sldImageData}" alt="Single Line Diagram" class="sld-image">
    ` : ''}
    
    <!-- Footer -->
    <div class="footer">
      <p><strong>Thank you for your business!</strong></p>
      <p>This quotation is valid for 30 days from the date of issue.</p>
      <p>For any queries, please contact Madhavi Electrical Solutions.</p>
    </div>
  </div>
</body>
</html>
  `;

  return new Blob([html], { type: 'text/html' });
}
