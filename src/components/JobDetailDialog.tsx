import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { JobStatusBadge } from "./JobStatusBadge";
import { JobWithStatus } from "@/lib/types";
import { 
  ArrowClockwise, 
  Trash, 
  Copy,
  Clock,
  Calendar
} from "@phosphor-icons/react";
import { formatDistanceToNow, format } from "date-fns";
import { toast } from "sonner";

interface JobDetailDialogProps {
  job: JobWithStatus | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRetryJob: (jobId: string) => void;
  onDeleteJob: (jobId: string) => void;
}

export function JobDetailDialog({ 
  job, 
  open, 
  onOpenChange, 
  onRetryJob, 
  onDeleteJob 
}: JobDetailDialogProps) {
  if (!job) return null;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  const formatPayload = (payload: any) => {
    try {
      return JSON.stringify(payload, null, 2);
    } catch {
      return String(payload);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-3">
              Job Details
              <JobStatusBadge status={job.status} />
            </DialogTitle>
            <div className="flex items-center gap-2">
              {job.status === 'failed' && (
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => onRetryJob(job.id)}
                >
                  <ArrowClockwise className="h-4 w-4 mr-2" />
                  Retry
                </Button>
              )}
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => onDeleteJob(job.id)}
              >
                <Trash className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Job ID</label>
                <div className="flex items-center gap-2 mt-1">
                  <code className="text-sm bg-muted px-2 py-1 rounded font-mono">
                    {job.id}
                  </code>
                  <Button 
                    size="sm" 
                    variant="ghost"
                    onClick={() => copyToClipboard(job.id)}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-muted-foreground">Task</label>
                <p className="mt-1 font-medium">{job.task_identifier}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Priority</label>
                <Badge variant="secondary" className="mt-1">
                  {job.priority}
                </Badge>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Attempts</label>
                <p className="mt-1">
                  {job.attempts} / {job.max_attempts}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Created</label>
                <div className="mt-1 flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4" />
                  {format(new Date(job.created_at), 'PPp')}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatDistanceToNow(new Date(job.created_at), { addSuffix: true })}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Run At</label>
                <div className="mt-1 flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4" />
                  {format(new Date(job.run_at), 'PPp')}
                </div>
              </div>

              {job.key && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Key</label>
                  <div className="flex items-center gap-2 mt-1">
                    <code className="text-sm bg-muted px-2 py-1 rounded font-mono">
                      {job.key}
                    </code>
                    <Button 
                      size="sm" 
                      variant="ghost"
                      onClick={() => copyToClipboard(job.key!)}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              )}

              {job.duration && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Duration</label>
                  <p className="mt-1">{job.duration}ms</p>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Payload */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium text-muted-foreground">Payload</label>
              <Button 
                size="sm" 
                variant="ghost"
                onClick={() => copyToClipboard(formatPayload(job.payload))}
              >
                <Copy className="h-3 w-3 mr-1" />
                Copy
              </Button>
            </div>
            <pre className="text-sm bg-muted p-4 rounded-md overflow-x-auto font-mono">
              {formatPayload(job.payload)}
            </pre>
          </div>

          {/* Error Details */}
          {job.last_error && (
            <>
              <Separator />
              <div>
                <label className="text-sm font-medium text-muted-foreground">Error</label>
                <div className="mt-2 p-4 bg-destructive/5 border border-destructive/20 rounded-md">
                  <p className="text-sm text-destructive font-mono">
                    {job.last_error}
                  </p>
                </div>
              </div>
            </>
          )}

          {/* Worker Info */}
          {job.locked_by && (
            <>
              <Separator />
              <div>
                <label className="text-sm font-medium text-muted-foreground">Worker Info</label>
                <div className="mt-2 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Locked By</p>
                    <code className="text-sm bg-muted px-2 py-1 rounded font-mono">
                      {job.locked_by}
                    </code>
                  </div>
                  {job.locked_at && (
                    <div>
                      <p className="text-xs text-muted-foreground">Locked At</p>
                      <p className="text-sm">
                        {format(new Date(job.locked_at), 'PPp')}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}