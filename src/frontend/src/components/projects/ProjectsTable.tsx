import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { FolderOpen } from 'lucide-react';
import type { Project } from '../../backend';
import ProjectLastQuotationCell from './ProjectLastQuotationCell';

interface ProjectsTableProps {
  projects: Project[];
  onOpenProject: (projectId: number) => void;
}

export default function ProjectsTable({ projects, onOpenProject }: ProjectsTableProps) {
  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1_000_000);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <div className="rounded-lg border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Project Name</TableHead>
            <TableHead>Created</TableHead>
            <TableHead>Modified</TableHead>
            <TableHead>Last Quotation</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {projects.map((project) => (
            <TableRow key={project.id}>
              <TableCell className="font-medium">{project.name}</TableCell>
              <TableCell className="text-muted-foreground">{formatDate(project.createdAt)}</TableCell>
              <TableCell className="text-muted-foreground">{formatDate(project.modifiedAt)}</TableCell>
              <ProjectLastQuotationCell projectId={project.id} />
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onOpenProject(project.id)}
                  className="gap-2"
                >
                  <FolderOpen className="h-4 w-4" />
                  Open
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
