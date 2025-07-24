export interface Job {
  id: string;
  task_identifier: string;
  payload: any;
  priority: number;
  run_at: string;
  attempts: number;
  max_attempts: number;
  last_error?: string;
  created_at: string;
  updated_at: string;
  key?: string;
  revision: number;
  flags?: Record<string, any>;
  job_queue_id?: number;
  locked_at?: string;
  locked_by?: string;
}

export type JobStatus = 'pending' | 'active' | 'completed' | 'failed' | 'cancelled';

export interface JobWithStatus extends Job {
  status: JobStatus;
  duration?: number;
  completed_at?: string;
  failed_at?: string;
}

export interface JobCounts {
  pending: number;
  active: number;
  completed: number;
  failed: number;
  total: number;
}

export interface JobQueue {
  queue_name: string;
  job_count: number;
  locked_job_count: number;
  is_paused: boolean;
}

export interface WorkerPool {
  worker_id: string;
  worker_pool_id: number;
  task_identifiers: string[];
  is_active: boolean;
  started_at: string;
  last_job_started_at?: string;
}

export interface SystemMetrics {
  jobs_per_second: number;
  avg_job_duration: number;
  error_rate: number;
  queue_depth: number;
  active_workers: number;
  timestamp: string;
}