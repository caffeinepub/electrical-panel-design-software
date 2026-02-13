import { useState } from 'react';
import { useNavigate, useLocation } from '@tanstack/react-router';
import { useCurrentUser } from '../../hooks/useCurrentUser';
import LoginButton from '../auth/LoginButton';
import NewProjectDialog from '../projects/NewProjectDialog';
import { useCreateProject } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
  LayoutDashboard, 
  Plus, 
  Package, 
  FileText, 
  Settings, 
  Users,
  ChevronRight
} from 'lucide-react';
import { Role } from '../../backend';
import { toast } from 'sonner';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { userProfile, isAdmin } = useCurrentUser();
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const createProjectMutation = useCreateProject();

  const handleCreateProject = async (name: string, gstRate: number) => {
    try {
      const project = await createProjectMutation.mutateAsync({ 
        name, 
        gstRate: BigInt(gstRate) 
      });
      setNewProjectOpen(false);
      toast.success('Project created successfully');
      navigate({ to: '/dashboard' });
    } catch (error) {
      console.error('Failed to create project:', error);
      toast.error('Failed to create project');
    }
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/components', label: 'Component Library', icon: Package },
    { path: '/reports', label: 'Reports', icon: FileText },
    { path: '/settings', label: 'Settings', icon: Settings },
  ];

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Left Sidebar */}
      <aside className="w-64 bg-card border-r border-border flex flex-col">
        {/* Logo/Brand */}
        <div className="h-16 flex items-center gap-3 px-4 border-b border-border">
          <img 
            src="/assets/generated/madhavi-electrical-solutions-logo.dim_512x512.png" 
            alt="Madhavi Electrical Solutions" 
            className="h-10 w-10 rounded"
          />
          <span className="font-bold text-sm leading-tight">Madhavi Electrical Solutions</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                onClick={() => navigate({ to: item.path })}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium transition-colors ${
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                <span className="flex-1 text-left">{item.label}</span>
                {active && <ChevronRight className="h-4 w-4 flex-shrink-0" />}
              </button>
            );
          })}

          <Separator className="my-4" />

          {/* New Project Button */}
          <button
            onClick={() => setNewProjectOpen(true)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium bg-accent text-accent-foreground hover:bg-accent/80 transition-colors"
          >
            <Plus className="h-4 w-4 flex-shrink-0" />
            <span className="flex-1 text-left">New Project</span>
          </button>

          {isAdmin && (
            <>
              <Separator className="my-4" />
              <button
                onClick={() => navigate({ to: '/admin' })}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium transition-colors ${
                  isActive('/admin')
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
              >
                <Users className="h-4 w-4 flex-shrink-0" />
                <span className="flex-1 text-left">Admin</span>
                {isActive('/admin') && <ChevronRight className="h-4 w-4 flex-shrink-0" />}
              </button>
            </>
          )}
        </nav>

        {/* User Profile & Logout */}
        <div className="border-t border-border p-4 space-y-3">
          {userProfile && (
            <div className="space-y-1">
              <p className="text-sm font-medium truncate">{userProfile.username}</p>
              <p className="text-xs text-muted-foreground capitalize">
                {userProfile.role === Role.admin ? 'Admin' : 'Staff'}
              </p>
            </div>
          )}
          <LoginButton />
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="h-16 bg-card border-b border-border flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-semibold text-foreground">
              {location.pathname === '/dashboard' && 'Dashboard'}
              {location.pathname === '/components' && 'Component Library'}
              {location.pathname === '/reports' && 'Reports'}
              {location.pathname === '/settings' && 'Settings'}
              {location.pathname === '/admin' && 'Admin Panel'}
              {location.pathname === '/projects' && 'Projects'}
              {location.pathname.startsWith('/projects/') && 'Project Editor'}
            </h1>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>v1.0.0</span>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>

        {/* Footer */}
        <footer className="h-8 bg-card border-t border-border flex items-center justify-center text-xs text-muted-foreground">
          <p>
            © {new Date().getFullYear()} Built with ❤️ using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
                window.location.hostname
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </footer>
      </div>

      {/* New Project Dialog */}
      <NewProjectDialog
        open={newProjectOpen}
        onOpenChange={setNewProjectOpen}
        onSubmit={handleCreateProject}
        isLoading={createProjectMutation.isPending}
      />
    </div>
  );
}
