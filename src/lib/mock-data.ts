import { JobWithStatus, JobCounts, JobQueue, WorkerPool, SystemMetrics, JobStatus } from './types';

// Mock data generator for demo purposes
export const generateMockJob = (id: string, status: JobStatus): JobWithStatus => {
  const now = new Date();
  const createdAt = new Date(now.getTime() - Math.random() * 86400000); // Last 24 hours
  const taskIdentifiers = ['send-email', 'process-payment', 'generate-report', 'sync-data', 'cleanup-files'];
  const payloads = [
    { email: 'user@example.com', template: 'welcome' },
    { amount: 99.99, currency: 'USD', customer_id: '123' },
    { report_type: 'monthly', user_id: '456' },
    { source: 'external_api', batch_id: 'batch_789' },
    { path: '/tmp/uploads', older_than_days: 30 }
  ];

  const baseJob: JobWithStatus = {
    id,
    task_identifier: taskIdentifiers[Math.floor(Math.random() * taskIdentifiers.length)],
    payload: payloads[Math.floor(Math.random() * payloads.length)],
    priority: Math.floor(Math.random() * 10),
    run_at: createdAt.toISOString(),
    attempts: status === 'failed' ? Math.floor(Math.random() * 3) + 1 : Math.floor(Math.random() * 2),
    max_attempts: 5,
    created_at: createdAt.toISOString(),
    updated_at: now.toISOString(),
    revision: 1,
    status,
    key: Math.random() > 0.7 ? `job-key-${Math.floor(Math.random() * 1000)}` : undefined,
  };

  if (status === 'failed') {
    baseJob.last_error = 'Connection timeout after 30 seconds';
    baseJob.failed_at = now.toISOString();
  } else if (status === 'completed') {
    baseJob.completed_at = now.toISOString();
    baseJob.duration = Math.floor(Math.random() * 10000) + 100; // 100ms to 10s
  } else if (status === 'active') {
    baseJob.locked_at = now.toISOString();
    baseJob.locked_by = `worker-${Math.floor(Math.random() * 5) + 1}`;
  }

  return baseJob;
};

export const generateMockJobs = (count: number): JobWithStatus[] => {
  const statuses: JobStatus[] = ['pending', 'active', 'completed', 'failed'];
  const jobs: JobWithStatus[] = [];

  for (let i = 0; i < count; i++) {
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    jobs.push(generateMockJob(`job-${i + 1}`, status));
  }

  return jobs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
};

export const calculateJobCounts = (jobs: JobWithStatus[]): JobCounts => {
  const counts = jobs.reduce((acc, job) => {
    acc[job.status]++;
    acc.total++;
    return acc;
  }, { pending: 0, active: 0, completed: 0, failed: 0, total: 0 });

  return counts;
};

export const generateMockQueues = (): JobQueue[] => [
  { queue_name: 'default', job_count: 45, locked_job_count: 3, is_paused: false },
  { queue_name: 'high-priority', job_count: 12, locked_job_count: 2, is_paused: false },
  { queue_name: 'email', job_count: 28, locked_job_count: 1, is_paused: false },
  { queue_name: 'reports', job_count: 8, locked_job_count: 0, is_paused: true },
];

export const generateMockWorkers = (): WorkerPool[] => [
  {
    worker_id: 'worker-1',
    worker_pool_id: 1,
    task_identifiers: ['send-email', 'process-payment'],
    is_active: true,
    started_at: new Date(Date.now() - 3600000).toISOString(),
    last_job_started_at: new Date(Date.now() - 300000).toISOString(),
  },
  {
    worker_id: 'worker-2',
    worker_pool_id: 1,
    task_identifiers: ['generate-report', 'sync-data'],
    is_active: true,
    started_at: new Date(Date.now() - 7200000).toISOString(),
    last_job_started_at: new Date(Date.now() - 120000).toISOString(),
  },
  {
    worker_id: 'worker-3',
    worker_pool_id: 2,
    task_identifiers: ['cleanup-files'],
    is_active: false,
    started_at: new Date(Date.now() - 10800000).toISOString(),
  },
];

export const generateMockMetrics = (): SystemMetrics => ({
  jobs_per_second: Math.random() * 10 + 1,
  avg_job_duration: Math.random() * 5000 + 500,
  error_rate: Math.random() * 0.05,
  queue_depth: Math.floor(Math.random() * 100) + 20,
  active_workers: 2,
  timestamp: new Date().toISOString(),
});