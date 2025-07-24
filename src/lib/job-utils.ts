import { JobWithStatus, JobStatus } from "./types";

export const formatDuration = (ms: number): string => {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  if (ms < 3600000) return `${(ms / 60000).toFixed(1)}m`;
  return `${(ms / 3600000).toFixed(1)}h`;
};

export const getJobStatusColor = (status: JobStatus): string => {
  switch (status) {
    case 'pending': return 'text-muted-foreground';
    case 'active': return 'text-info';
    case 'completed': return 'text-success';
    case 'failed': return 'text-destructive';
    case 'cancelled': return 'text-secondary-foreground';
    default: return 'text-muted-foreground';
  }
};

export const getJobPriorityLabel = (priority: number): string => {
  if (priority >= 8) return 'Urgent';
  if (priority >= 5) return 'High';
  if (priority >= 3) return 'Normal';
  if (priority >= 1) return 'Low';
  return 'Lowest';
};

export const isJobOverdue = (job: JobWithStatus): boolean => {
  if (job.status !== 'pending') return false;
  return new Date(job.run_at).getTime() < Date.now();
};

export const getJobAge = (job: JobWithStatus): number => {
  return Date.now() - new Date(job.created_at).getTime();
};

export const sortJobs = (jobs: JobWithStatus[], sortBy: string, sortOrder: 'asc' | 'desc'): JobWithStatus[] => {
  return [...jobs].sort((a, b) => {
    let comparison = 0;
    
    switch (sortBy) {
      case 'created_at':
        comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        break;
      case 'task_identifier':
        comparison = a.task_identifier.localeCompare(b.task_identifier);
        break;
      case 'status':
        comparison = a.status.localeCompare(b.status);
        break;
      case 'priority':
        comparison = a.priority - b.priority;
        break;
      case 'attempts':
        comparison = a.attempts - b.attempts;
        break;
      default:
        return 0;
    }
    
    return sortOrder === 'asc' ? comparison : -comparison;
  });
};

export const filterJobs = (
  jobs: JobWithStatus[], 
  searchTerm: string, 
  statusFilter: JobStatus | 'all',
  showOverdueOnly: boolean = false
): JobWithStatus[] => {
  return jobs.filter(job => {
    const matchesSearch = !searchTerm || 
      job.task_identifier.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (job.key && job.key.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || job.status === statusFilter;
    const matchesOverdue = !showOverdueOnly || isJobOverdue(job);
    
    return matchesSearch && matchesStatus && matchesOverdue;
  });
};