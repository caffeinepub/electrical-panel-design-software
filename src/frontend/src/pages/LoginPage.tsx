import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useCurrentUser } from '../hooks/useCurrentUser';
import LoginButton from '../components/auth/LoginButton';
import { Zap, Shield, Layers, FileText, DollarSign } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useCurrentUser();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate({ to: '/projects' });
    }
  }, [isAuthenticated, isLoading, navigate]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="max-w-6xl w-full grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-primary p-3">
                  <Zap className="h-8 w-8 text-primary-foreground" />
                </div>
                <h1 className="text-4xl font-bold tracking-tight">Panel Designer</h1>
              </div>
              <p className="text-xl text-muted-foreground">
                Professional Electrical Panel Design Software
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-semibold">Key Features</h2>
              <div className="grid gap-4">
                <div className="flex gap-3 items-start">
                  <div className="rounded-lg bg-accent p-2 mt-1">
                    <Layers className="h-5 w-5 text-accent-foreground" />
                  </div>
                  <div>
                    <h3 className="font-medium">Drag & Drop Layout</h3>
                    <p className="text-sm text-muted-foreground">
                      Intuitive component placement with visual panel design
                    </p>
                  </div>
                </div>
                <div className="flex gap-3 items-start">
                  <div className="rounded-lg bg-accent p-2 mt-1">
                    <Shield className="h-5 w-5 text-accent-foreground" />
                  </div>
                  <div>
                    <h3 className="font-medium">Auto Calculations</h3>
                    <p className="text-sm text-muted-foreground">
                      Automatic load and busbar sizing calculations
                    </p>
                  </div>
                </div>
                <div className="flex gap-3 items-start">
                  <div className="rounded-lg bg-accent p-2 mt-1">
                    <FileText className="h-5 w-5 text-accent-foreground" />
                  </div>
                  <div>
                    <h3 className="font-medium">Export & Reports</h3>
                    <p className="text-sm text-muted-foreground">
                      Generate PDF diagrams and Excel material lists
                    </p>
                  </div>
                </div>
                <div className="flex gap-3 items-start">
                  <div className="rounded-lg bg-accent p-2 mt-1">
                    <DollarSign className="h-5 w-5 text-accent-foreground" />
                  </div>
                  <div>
                    <h3 className="font-medium">Cost Estimation</h3>
                    <p className="text-sm text-muted-foreground">
                      Automatic BOM generation and project costing
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4">
              <LoginButton />
            </div>
          </div>

          <div className="hidden lg:block">
            <div className="rounded-2xl border-2 border-border bg-card p-8 shadow-2xl">
              <div className="space-y-6">
                <div className="aspect-video rounded-lg bg-accent/20 flex items-center justify-center border border-border">
                  <div className="text-center space-y-2">
                    <Zap className="h-16 w-16 mx-auto text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">Panel Design Preview</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="rounded-lg bg-accent/30 p-4 text-center border border-border">
                    <p className="text-2xl font-bold">MCCB</p>
                    <p className="text-xs text-muted-foreground">Main Circuit</p>
                  </div>
                  <div className="rounded-lg bg-accent/30 p-4 text-center border border-border">
                    <p className="text-2xl font-bold">MCB</p>
                    <p className="text-xs text-muted-foreground">Branch Circuit</p>
                  </div>
                  <div className="rounded-lg bg-accent/30 p-4 text-center border border-border">
                    <p className="text-2xl font-bold">Busbar</p>
                    <p className="text-xs text-muted-foreground">Distribution</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
