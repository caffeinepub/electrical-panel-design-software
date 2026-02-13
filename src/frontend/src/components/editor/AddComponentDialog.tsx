import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useAddComponent } from '../../hooks/useQueries';
import { createComponentType } from '../../lib/componentCatalog';
import type { ComponentDefinition } from '../../lib/componentCatalog';
import { toast } from 'sonner';

interface AddComponentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  componentDef: ComponentDefinition;
  projectId: number;
}

export default function AddComponentDialog({
  open,
  onOpenChange,
  componentDef,
  projectId,
}: AddComponentDialogProps) {
  const [ratingOrSize, setRatingOrSize] = useState(componentDef.defaultRating || componentDef.defaultSize || 0);
  const [quantity, setQuantity] = useState(1);
  const [unitCost, setUnitCost] = useState(0);

  const addComponent = useAddComponent();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await addComponent.mutateAsync({
        projectId,
        componentType: createComponentType(componentDef.type, ratingOrSize),
        quantity,
        unitCost: BigInt(Math.round(unitCost * 100)),
      });

      toast.success(`${componentDef.label} added successfully`);
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to add component');
      console.error(error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add {componentDef.label}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="rating">
                {componentDef.type === 'busbar' ? 'Size (mm)' : 'Rating (A)'}
              </Label>
              <Input
                id="rating"
                type="number"
                min="1"
                value={ratingOrSize}
                onChange={(e) => setRatingOrSize(parseInt(e.target.value) || 0)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="unitCost">Unit Cost ($)</Label>
              <Input
                id="unitCost"
                type="number"
                min="0"
                step="0.01"
                value={unitCost}
                onChange={(e) => setUnitCost(parseFloat(e.target.value) || 0)}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={addComponent.isPending}>
              {addComponent.isPending ? 'Adding...' : 'Add Component'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
