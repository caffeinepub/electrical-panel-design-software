import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { useGetClientDetails, useSaveClientDetails } from '../../hooks/useQueries';
import type { ProjectId, ClientDetails } from '../../backend';
import { toast } from 'sonner';

interface ClientDetailsFormProps {
  projectId: ProjectId;
}

export default function ClientDetailsForm({ projectId }: ClientDetailsFormProps) {
  const { data: clientDetails, isLoading } = useGetClientDetails(projectId);
  const saveClientDetails = useSaveClientDetails();

  const [formData, setFormData] = useState<ClientDetails>({
    name: '',
    address: '',
    phone: '',
    email: '',
  });

  useEffect(() => {
    if (clientDetails) {
      setFormData(clientDetails);
    }
  }, [clientDetails]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error('Client name is required');
      return;
    }

    try {
      await saveClientDetails.mutateAsync({ projectId, details: formData });
      toast.success('Client details saved successfully');
    } catch (error) {
      console.error('Failed to save client details:', error);
      toast.error('Failed to save client details');
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Client Details</CardTitle>
        <CardDescription>
          Enter the client information for this project
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="client-name">
                Client Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="client-name"
                placeholder="Enter client name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                disabled={saveClientDetails.isPending}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="client-phone">Phone</Label>
              <Input
                id="client-phone"
                type="tel"
                placeholder="Enter phone number"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                disabled={saveClientDetails.isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="client-email">Email</Label>
              <Input
                id="client-email"
                type="email"
                placeholder="Enter email address"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                disabled={saveClientDetails.isPending}
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="client-address">Address</Label>
              <Input
                id="client-address"
                placeholder="Enter client address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                disabled={saveClientDetails.isPending}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={saveClientDetails.isPending}>
              {saveClientDetails.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Client Details
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
