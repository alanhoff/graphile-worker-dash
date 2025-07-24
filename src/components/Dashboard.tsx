import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MetricsCards } from "@/components/MetricsCards";
import { JobTable } from "@/components/JobTable";
import { JobDetailDialog } from "@/components/JobDetailDialog";
import { Analytics } from "@/components/Analytics";
import { JobWithStatus, JobCounts, JobStatus } from "@/lib/types";
import { useKV } from "@github/spark/hooks";
import { 
  generateMockJobs, 
  calculateJobCounts, 
  generateMockJob 
} from "@/lib/mock-data";
import { 
  ArrowClockwise, 
  Pause, 
  Play, 
  Settings,
  MagnifyingGlass,
  ChartBar
} from "@phosphor-icons/react";
import { toast } from "sonner";

export function Dashboard() {
  const [jobs, setJobs] = useKV<JobWithStatus[]>("graphile-jobs", []);
  const [isLoading, setIsLoading] = useState(false);
  const [isPolling, setIsPolling] = useKV("is-polling", true);
  const [selectedJob, setSelectedJob] = useState<JobWithStatus | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<JobStatus | "all">("all");
  const [refreshInterval, setRefreshInterval] = useKV("refresh-interval", 2000);

  // Initialize with mock data if empty
  useEffect(() => {
    if (jobs.length === 0) {
      setJobs(generateMockJobs(50));
    }
  }, []);

  // Auto-refresh polling
  useEffect(() => {
    if (!isPolling) return;

    const interval = setInterval(() => {
      // Simulate job updates by occasionally changing status
      setJobs((currentJobs) => {
        return currentJobs.map(job => {
          if (Math.random() < 0.1) { // 10% chance to update
            const statuses: JobStatus[] = ['pending', 'active', 'completed', 'failed'];
            const newStatus = statuses[Math.floor(Math.random() * statuses.length)];
            return { ...job, status: newStatus, updated_at: new Date().toISOString() };
          }
          return job;
        });
      });
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [isPolling, refreshInterval]);

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = searchTerm === "" || 
      job.task_identifier.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || job.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const counts = calculateJobCounts(filteredJobs);

  const handleRefresh = async () => {
    setIsLoading(true);
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Add some new jobs and update existing ones
    setJobs((currentJobs) => {
      const newJobs = Array.from({ length: 3 }, (_, i) => 
        generateMockJob(`new-job-${Date.now()}-${i}`, 'pending')
      );
      return [...newJobs, ...currentJobs];
    });
    
    setIsLoading(false);
    toast.success("Jobs refreshed");
  };

  const handleRetryJob = (jobId: string) => {
    setJobs((currentJobs) =>
      currentJobs.map(job =>
        job.id === jobId
          ? { ...job, status: 'pending' as JobStatus, attempts: job.attempts + 1 }
          : job
      )
    );
    toast.success("Job queued for retry");
  };

  const handleDeleteJob = (jobId: string) => {
    setJobs((currentJobs) => currentJobs.filter(job => job.id !== jobId));
    toast.success("Job deleted");
    if (selectedJob?.id === jobId) {
      setSelectedJob(null);
    }
  };

  const handleBulkAction = (action: 'retry' | 'delete', jobIds: string[]) => {
    if (action === 'retry') {
      setJobs((currentJobs) =>
        currentJobs.map(job =>
          jobIds.includes(job.id)
            ? { ...job, status: 'pending' as JobStatus, attempts: job.attempts + 1 }
            : job
        )
      );
      toast.success(`${jobIds.length} jobs queued for retry`);
    } else if (action === 'delete') {
      setJobs((currentJobs) => currentJobs.filter(job => !jobIds.includes(job.id)));
      toast.success(`${jobIds.length} jobs deleted`);
    }
  };

  const handlePauseResume = () => {
    setIsPolling(!isPolling);
    toast.success(isPolling ? "Auto-refresh paused" : "Auto-refresh resumed");
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Graphile Worker Dashboard
              </h1>
              <p className="text-muted-foreground mt-1">
                Monitor and manage your job queues
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <Select 
                value={refreshInterval.toString()} 
                onValueChange={(value) => setRefreshInterval(parseInt(value))}
              >
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1000">1 second</SelectItem>
                  <SelectItem value="2000">2 seconds</SelectItem>
                  <SelectItem value="5000">5 seconds</SelectItem>
                  <SelectItem value="10000">10 seconds</SelectItem>
                </SelectContent>
              </Select>
              
              <Button 
                variant="outline" 
                onClick={handlePauseResume}
              >
                {isPolling ? (
                  <>
                    <Pause className="h-4 w-4 mr-2" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 mr-2" />
                    Resume
                  </>
                )}
              </Button>
              
              <Button onClick={handleRefresh} disabled={isLoading}>
                <ArrowClockwise className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 space-y-6">
        <MetricsCards counts={counts} isLoading={isLoading} />

        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <MagnifyingGlass className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search jobs by ID or task..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as JobStatus | "all")}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Tabs defaultValue="jobs" className="space-y-6">
          <TabsList>
            <TabsTrigger value="jobs">Jobs ({counts.total})</TabsTrigger>
            <TabsTrigger value="failed">Failed ({counts.failed})</TabsTrigger>
            <TabsTrigger value="analytics">
              <ChartBar className="h-4 w-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="jobs" className="space-y-4">
            <JobTable
              jobs={filteredJobs}
              onViewJob={setSelectedJob}
              onRetryJob={handleRetryJob}
              onDeleteJob={handleDeleteJob}
              onBulkAction={handleBulkAction}
              isLoading={isLoading}
            />
          </TabsContent>

          <TabsContent value="failed" className="space-y-4">
            <JobTable
              jobs={filteredJobs.filter(job => job.status === 'failed')}
              onViewJob={setSelectedJob}
              onRetryJob={handleRetryJob}
              onDeleteJob={handleDeleteJob}
              onBulkAction={handleBulkAction}
              isLoading={isLoading}
            />
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <Analytics jobs={jobs} />
          </TabsContent>

          <TabsContent value="settings" className="space-y-4">
            <div className="rounded-lg border p-6">
              <div className="flex items-center gap-2 mb-4">
                <Settings className="h-5 w-5" />
                <h3 className="text-lg font-semibold">Dashboard Settings</h3>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Auto-refresh Interval</label>
                  <Select 
                    value={refreshInterval.toString()} 
                    onValueChange={(value) => setRefreshInterval(parseInt(value))}
                  >
                    <SelectTrigger className="w-60 mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1000">1 second</SelectItem>
                      <SelectItem value="2000">2 seconds</SelectItem>
                      <SelectItem value="5000">5 seconds</SelectItem>
                      <SelectItem value="10000">10 seconds</SelectItem>
                      <SelectItem value="30000">30 seconds</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button 
                    variant={isPolling ? "destructive" : "default"}
                    onClick={handlePauseResume}
                  >
                    {isPolling ? (
                      <>
                        <Pause className="h-4 w-4 mr-2" />
                        Pause Auto-refresh
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" />
                        Resume Auto-refresh
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <JobDetailDialog
        job={selectedJob}
        open={!!selectedJob}
        onOpenChange={(open) => !open && setSelectedJob(null)}
        onRetryJob={handleRetryJob}
        onDeleteJob={handleDeleteJob}
      />
    </div>
  );
}