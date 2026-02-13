import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign } from 'lucide-react';
import { useGetProjectCost } from '../../hooks/useQueries';

interface CostSummaryPanelProps {
  projectId: number;
}

export default function CostSummaryPanel({ projectId }: CostSummaryPanelProps) {
  const { data: costs, isLoading } = useGetProjectCost(projectId);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Cost Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          Cost Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <div className="flex justify-between items-center pb-3 border-b border-border">
            <span className="text-sm text-muted-foreground">Component Total</span>
            <span className="text-lg font-semibold">
              ${costs ? (Number(costs.componentTotal) / 100).toFixed(2) : '0.00'}
            </span>
          </div>
          <div className="flex justify-between items-center pb-3 border-b border-border">
            <span className="text-sm text-muted-foreground">Labor Cost</span>
            <span className="text-lg font-semibold">
              ${costs ? (Number(costs.laborCost) / 100).toFixed(2) : '0.00'}
            </span>
          </div>
          <div className="flex justify-between items-center pb-3 border-b border-border">
            <span className="text-sm text-muted-foreground">Markup</span>
            <span className="text-lg font-semibold">
              ${costs ? (Number(costs.markup) / 100).toFixed(2) : '0.00'}
            </span>
          </div>
          <div className="flex justify-between items-center pt-3">
            <span className="text-lg font-bold">Total Cost</span>
            <span className="text-2xl font-bold text-primary">
              ${costs ? (Number(costs.totalCost) / 100).toFixed(2) : '0.00'}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
