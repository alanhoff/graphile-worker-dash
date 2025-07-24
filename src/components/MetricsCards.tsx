import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { JobCounts } from "@/lib/types";
import { 
  Clock, 
  Play, 
  CheckCircle, 
  AlertTriangle,
  BarChart3 
} from "@phosphor-icons/react";

interface MetricsCardsProps {
  counts: JobCounts;
  isLoading?: boolean;
}

export function MetricsCards({ counts, isLoading }: MetricsCardsProps) {
  const metrics = [
    {
      title: "Pending",
      value: counts.pending,
      icon: Clock,
      color: "text-muted-foreground",
      bgColor: "bg-muted/10",
    },
    {
      title: "Active", 
      value: counts.active,
      icon: Play,
      color: "text-info",
      bgColor: "bg-info/10",
    },
    {
      title: "Completed",
      value: counts.completed,
      icon: CheckCircle,
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      title: "Failed",
      value: counts.failed,
      icon: AlertTriangle,
      color: "text-destructive",
      bgColor: "bg-destructive/10",
    },
    {
      title: "Total",
      value: counts.total,
      icon: BarChart3,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
      {metrics.map((metric) => {
        const Icon = metric.icon;
        return (
          <Card key={metric.title} className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {metric.title}
              </CardTitle>
              <div className={`p-2 rounded-md ${metric.bgColor}`}>
                <Icon className={`h-4 w-4 ${metric.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isLoading ? (
                  <div className="h-8 w-16 bg-muted animate-pulse rounded" />
                ) : (
                  metric.value.toLocaleString()
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}