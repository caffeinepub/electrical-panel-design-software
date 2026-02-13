import { TableCell } from '@/components/ui/table';
import { useGetQuotationMetadata } from '../../hooks/useQueries';
import type { ProjectId } from '../../backend';
import { Loader2 } from 'lucide-react';

interface ProjectLastQuotationCellProps {
  projectId: ProjectId;
}

export default function ProjectLastQuotationCell({ projectId }: ProjectLastQuotationCellProps) {
  const { data: metadata, isLoading } = useGetQuotationMetadata(projectId);

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1_000_000);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  if (isLoading) {
    return (
      <TableCell className="text-muted-foreground">
        <Loader2 className="h-3 w-3 animate-spin" />
      </TableCell>
    );
  }

  if (!metadata || !metadata.lastCreatedTimestamp) {
    return (
      <TableCell className="text-muted-foreground italic text-sm">
        Never
      </TableCell>
    );
  }

  return (
    <TableCell className="text-muted-foreground">
      {formatDate(metadata.lastCreatedTimestamp)}
    </TableCell>
  );
}
