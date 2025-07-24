import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { JobStatusBadge } from "./JobStatusBadge";
import { JobWithStatus } from "@/lib/types";
import { 
  ArrowClockwise, 
  Trash, 
  Eye, 
  CaretUp, 
  CaretDown 
} from "@phosphor-icons/react";
import { formatDistanceToNow } from "date-fns";

interface JobTableProps {
  jobs: JobWithStatus[];
  onViewJob: (job: JobWithStatus) => void;
  onRetryJob: (jobId: string) => void;
  onDeleteJob: (jobId: string) => void;
  onBulkAction: (action: 'retry' | 'delete', jobIds: string[]) => void;
  isLoading?: boolean;
}

type SortField = 'created_at' | 'task_identifier' | 'status' | 'attempts';
type SortOrder = 'asc' | 'desc';

export function JobTable({ 
  jobs, 
  onViewJob, 
  onRetryJob, 
  onDeleteJob, 
  onBulkAction,
  isLoading 
}: JobTableProps) {
  const [selectedJobs, setSelectedJobs] = useState<string[]>([]);
  const [sortField, setSortField] = useState<SortField>('created_at');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const sortedJobs = [...jobs].sort((a, b) => {
    let aValue: any;
    let bValue: any;

    switch (sortField) {
      case 'created_at':
        aValue = new Date(a.created_at).getTime();
        bValue = new Date(b.created_at).getTime();
        break;
      case 'task_identifier':
        aValue = a.task_identifier;
        bValue = b.task_identifier;
        break;
      case 'status':
        aValue = a.status;
        bValue = b.status;
        break;
      case 'attempts':
        aValue = a.attempts;
        bValue = b.attempts;
        break;
      default:
        return 0;
    }

    if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const handleSelectAll = (checked: boolean) => {
    setSelectedJobs(checked ? jobs.map(job => job.id) : []);
  };

  const handleSelectJob = (jobId: string, checked: boolean) => {
    setSelectedJobs(prev => 
      checked 
        ? [...prev, jobId]
        : prev.filter(id => id !== jobId)
    );
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortOrder === 'asc' ? 
      <CaretUp className="inline h-3 w-3 ml-1" /> : 
      <CaretDown className="inline h-3 w-3 ml-1" />;
  };

  if (isLoading) {
    return (
      <div className="rounded-md border">
        <div className="p-8 text-center">
          <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-muted-foreground">Loading jobs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {selectedJobs.length > 0 && (
        <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-md">
          <span className="text-sm font-medium">
            {selectedJobs.length} job{selectedJobs.length !== 1 ? 's' : ''} selected
          </span>
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => onBulkAction('retry', selectedJobs)}
          >
            <ArrowClockwise className="h-3 w-3 mr-1" />
            Retry
          </Button>
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => onBulkAction('delete', selectedJobs)}
          >
            <Trash className="h-3 w-3 mr-1" />
            Delete
          </Button>
        </div>
      )}

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox 
                  checked={selectedJobs.length === jobs.length && jobs.length > 0}
                  onCheckedChange={handleSelectAll}
                />
              </TableHead>
              <TableHead 
                className="cursor-pointer hover:text-foreground"
                onClick={() => handleSort('task_identifier')}
              >
                Task <SortIcon field="task_identifier" />
              </TableHead>
              <TableHead 
                className="cursor-pointer hover:text-foreground"
                onClick={() => handleSort('status')}
              >
                Status <SortIcon field="status" />
              </TableHead>
              <TableHead 
                className="cursor-pointer hover:text-foreground"
                onClick={() => handleSort('attempts')}
              >
                Attempts <SortIcon field="attempts" />
              </TableHead>
              <TableHead 
                className="cursor-pointer hover:text-foreground"
                onClick={() => handleSort('created_at')}
              >
                Created <SortIcon field="created_at" />
              </TableHead>
              <TableHead>Priority</TableHead>
              <TableHead className="w-32">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedJobs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  No jobs found
                </TableCell>
              </TableRow>
            ) : (
              sortedJobs.map((job) => (
                <TableRow 
                  key={job.id}
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => onViewJob(job)}
                >
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Checkbox 
                      checked={selectedJobs.includes(job.id)}
                      onCheckedChange={(checked) => handleSelectJob(job.id, checked as boolean)}
                    />
                  </TableCell>
                  <TableCell className="font-medium">
                    {job.task_identifier}
                  </TableCell>
                  <TableCell>
                    <JobStatusBadge status={job.status} />
                  </TableCell>
                  <TableCell>
                    {job.attempts}/{job.max_attempts}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDistanceToNow(new Date(job.created_at), { addSuffix: true })}
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center justify-center w-6 h-6 text-xs font-medium bg-muted rounded">
                      {job.priority}
                    </span>
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-1">
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => onViewJob(job)}
                      >
                        <Eye className="h-3 w-3" />
                      </Button>
                      {job.status === 'failed' && (
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => onRetryJob(job.id)}
                        >
                          <ArrowClockwise className="h-3 w-3" />
                        </Button>
                      )}
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => onDeleteJob(job.id)}
                      >
                        <Trash className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}