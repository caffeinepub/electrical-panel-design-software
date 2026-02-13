import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

interface NewProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (name: string, gstRate: number) => void;
  isLoading: boolean;
}

export default function NewProjectDialog({ open, onOpenChange, onSubmit, isLoading }: NewProjectDialogProps) {
  const [name, setName] = useState('');
  const [gstRate, setGstRate] = useState('18');

  useEffect(() => {
    if (!open) {
      setName('');
      setGstRate('18');
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      const rate = parseFloat(gstRate) || 18;
      onSubmit(name.trim(), rate);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Project</DialogTitle>
          <DialogDescription>
            Enter a name for your new electrical panel design project
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="project-name">Project Name</Label>
            <Input
              id="project-name"
              placeholder="e.g., Main Distribution Panel"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isLoading}
              autoFocus
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="gst-rate">GST Rate (%)</Label>
            <Input
              id="gst-rate"
              type="number"
              min="0"
              max="100"
              step="0.01"
              placeholder="18"
              value={gstRate}
              onChange={(e) => setGstRate(e.target.value)}
              disabled={isLoading}
            />
            <p className="text-xs text-muted-foreground">
              Default GST rate for this project (typically 18% in India)
            </p>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={!name.trim() || isLoading}>
              {isLoading ? 'Creating...' : 'Create Project'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
