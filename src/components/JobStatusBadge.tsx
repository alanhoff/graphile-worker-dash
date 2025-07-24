import { Badge } from "@/components/ui/badge";
import { JobStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

interface JobStatusBadgeProps {
  status: JobStatus;
  className?: string;
}

export function JobStatusBadge({ status, className }: JobStatusBadgeProps) {
  const variants = {
    pending: "border-muted-foreground/20 bg-muted text-muted-foreground",
    active: "border-info/20 bg-info/10 text-info animate-pulse",
    completed: "border-success/20 bg-success/10 text-success",
    failed: "border-destructive/20 bg-destructive/10 text-destructive",
    cancelled: "border-secondary/20 bg-secondary/10 text-secondary-foreground",
  };

  const labels = {
    pending: "Pending",
    active: "Running",
    completed: "Completed", 
    failed: "Failed",
    cancelled: "Cancelled",
  };

  return (
    <Badge 
      variant="outline" 
      className={cn(variants[status], className)}
    >
      {labels[status]}
    </Badge>
  );
}