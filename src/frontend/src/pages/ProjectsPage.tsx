import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { useGetProjects, useCreateProject } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Plus, FolderOpen } from 'lucide-react';
import NewProjectDialog from '../components/projects/NewProjectDialog';
import ProjectsTable from '../components/projects/ProjectsTable';

export default function ProjectsPage() {
  const navigate = useNavigate();
  const { identity } = useCurrentUser();
  const [showNewDialog, setShowNewDialog] = useState(false);

  const { data: projects = [], isLoading } = useGetProjects(identity?.getPrincipal());
  const createProject = useCreateProject();

  // Sort projects by most recently modified
  const sortedProjects = [...projects].sort((a, b) => {
    return Number(b.modifiedAt - a.modifiedAt);
  });

  const handleCreateProject = async (name: string, gstRate: number) => {
    try {
      const project = await createProject.mutateAsync({ 
        name, 
        gstRate: BigInt(gstRate) 
      });
      setShowNewDialog(false);
      navigate({ to: '/projects/$projectId', params: { projectId: project.id.toString() } });
    } catch (error) {
      console.error('Failed to create project:', error);
    }
  };

  const handleOpenProject = (projectId: number) => {
    navigate({ to: '/projects/$projectId', params: { projectId: projectId.toString() } });
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
          <p className="text-muted-foreground">Manage your electrical panel design projects</p>
        </div>
        <Button onClick={() => setShowNewDialog(true)} size="lg" className="gap-2">
          <Plus className="h-5 w-5" />
          New Project
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
            <p className="text-muted-foreground">Loading projects...</p>
          </div>
        </div>
      ) : sortedProjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-border rounded-lg">
          <FolderOpen className="h-16 w-16 text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">No projects yet</h3>
          <p className="text-muted-foreground mb-6">Get started by creating your first project</p>
          <Button onClick={() => setShowNewDialog(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Create Project
          </Button>
        </div>
      ) : (
        <ProjectsTable projects={sortedProjects} onOpenProject={handleOpenProject} />
      )}

      <NewProjectDialog
        open={showNewDialog}
        onOpenChange={setShowNewDialog}
        onSubmit={handleCreateProject}
        isLoading={createProject.isPending}
      />
    </div>
  );
}
