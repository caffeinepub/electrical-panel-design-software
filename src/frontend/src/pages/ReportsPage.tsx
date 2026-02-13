import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, BarChart3 } from 'lucide-react';

export default function ReportsPage() {
  return (
    <div className="h-full flex items-center justify-center p-6">
      <Card className="max-w-2xl w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <div className="rounded-lg bg-primary/10 p-3">
              <FileText className="h-8 w-8 text-primary" />
            </div>
            Reports
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <BarChart3 className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-semibold">Coming Soon</h3>
                <p className="text-sm text-muted-foreground">
                  Generate comprehensive reports including bill of materials, electrical calculations, load analysis, cost summaries, and compliance documentation for your panel designs.
                </p>
              </div>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg border border-border">
              <p className="text-sm text-muted-foreground">
                This feature is currently under development. You can export project data from the project editor's Export tab.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
