import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import type { Project, MaterialListItem, ProjectCosts, ClientDetails } from '../../backend';

interface QuotationPreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Project;
  materialList: MaterialListItem[];
  costs: ProjectCosts;
  clientDetails: ClientDetails | null;
}

export default function QuotationPreviewDialog({
  open,
  onOpenChange,
  project,
  materialList,
  costs,
  clientDetails,
}: QuotationPreviewDialogProps) {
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

  const subtotal = costs.componentTotal;
  const gstRate = Number(project.gstRate);
  const gstAmount = costs.gstAmount;
  const grandTotal = costs.grandTotal;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Quotation Preview</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[calc(90vh-8rem)]">
          <div className="space-y-6 p-6 bg-background">
            {/* Company Header */}
            <div className="flex items-center gap-4 pb-4 border-b">
              <img 
                src="/assets/generated/madhavi-electrical-solutions-logo-lockup.dim_1400x400.png" 
                alt="Madhavi Electrical Solutions" 
                className="h-16 object-contain"
              />
            </div>

            {/* Project & Client Info */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-semibold uppercase text-muted-foreground mb-2">Project</h3>
                <p className="text-lg font-bold">{project.name}</p>
                <p className="text-sm text-muted-foreground">
                  Date: {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold uppercase text-muted-foreground mb-2">Bill To</h3>
                {clientDetails ? (
                  <div className="space-y-1">
                    <p className="font-semibold">{clientDetails.name}</p>
                    {clientDetails.address && <p className="text-sm">{clientDetails.address}</p>}
                    {clientDetails.phone && <p className="text-sm">Phone: {clientDetails.phone}</p>}
                    {clientDetails.email && <p className="text-sm">Email: {clientDetails.email}</p>}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground italic">No client details provided</p>
                )}
              </div>
            </div>

            <Separator />

            {/* Line Items */}
            <div>
              <h3 className="text-sm font-semibold uppercase text-muted-foreground mb-4">Items</h3>
              <div className="space-y-2">
                <div className="grid grid-cols-12 gap-2 text-xs font-semibold uppercase text-muted-foreground pb-2 border-b">
                  <div className="col-span-6">Description</div>
                  <div className="col-span-2 text-right">Qty</div>
                  <div className="col-span-2 text-right">Unit Price</div>
                  <div className="col-span-2 text-right">Total</div>
                </div>
                {materialList.map((item, index) => (
                  <div key={index} className="grid grid-cols-12 gap-2 text-sm py-2 border-b border-border/50">
                    <div className="col-span-6">{formatComponentType(item)}</div>
                    <div className="col-span-2 text-right">{item.quantity}</div>
                    <div className="col-span-2 text-right">{formatCurrency(item.unitCost)}</div>
                    <div className="col-span-2 text-right font-medium">{formatCurrency(item.totalCost)}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cost Summary */}
            <div className="flex justify-end">
              <div className="w-full md:w-80 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal:</span>
                  <span className="font-medium">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">GST ({gstRate}%):</span>
                  <span className="font-medium">{formatCurrency(gstAmount)}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>Grand Total:</span>
                  <span>{formatCurrency(grandTotal)}</span>
                </div>
              </div>
            </div>

            {/* Footer Note */}
            <div className="pt-4 border-t text-xs text-muted-foreground">
              <p>Thank you for your business!</p>
              <p className="mt-2">
                This quotation is valid for 30 days from the date of issue.
              </p>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
