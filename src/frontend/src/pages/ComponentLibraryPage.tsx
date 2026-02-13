import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, Wrench } from 'lucide-react';

export default function ComponentLibraryPage() {
  return (
    <div className="h-full flex items-center justify-center p-6">
      <Card className="max-w-2xl w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <div className="rounded-lg bg-primary/10 p-3">
              <Package className="h-8 w-8 text-primary" />
            </div>
            Component Library
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Wrench className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-semibold">Coming Soon</h3>
                <p className="text-sm text-muted-foreground">
                  The component library will provide a comprehensive catalog of electrical components including MCCBs, MCBs, contactors, relays, and busbars with detailed specifications and 3D models.
                </p>
              </div>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg border border-border">
              <p className="text-sm text-muted-foreground">
                This feature is currently under development. You can still add components to your projects through the project editor.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
