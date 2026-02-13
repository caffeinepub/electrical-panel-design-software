import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings, Sliders, Info } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

export default function SettingsPage() {
  return (
    <div className="h-full flex items-center justify-center p-6">
      <Card className="max-w-2xl w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <div className="rounded-lg bg-primary/10 p-3">
              <Settings className="h-8 w-8 text-primary" />
            </div>
            Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Sliders className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-semibold">Coming Soon</h3>
                <p className="text-sm text-muted-foreground">
                  Configure application preferences, default values, units of measurement, calculation parameters, export templates, and user interface customization options.
                </p>
              </div>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg border border-border">
              <p className="text-sm text-muted-foreground">
                This feature is currently under development. The application currently uses default settings optimized for electrical panel design.
              </p>
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-accent mt-0.5" />
              <div className="space-y-2">
                <h3 className="font-semibold">About This Application</h3>
                <div className="text-sm text-muted-foreground space-y-2">
                  <p>
                    This is a web-based electrical panel design application running on the Internet Computer blockchain platform.
                  </p>
                  <p>
                    <strong>Technical Stack:</strong> This application is built with React, TypeScript, and Motoko (Internet Computer backend). It does not use Kotlin, Android native frameworks, or Firebase database.
                  </p>
                  <p>
                    The application provides a modern web interface accessible from any device with a browser, offering features including project management, component selection, layout design, electrical calculations, and quotation generation with PDF export and sharing capabilities.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
