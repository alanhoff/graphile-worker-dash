import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { JobWithStatus } from "@/lib/types";
import { format, subHours, isAfter } from "date-fns";

interface AnalyticsProps {
  jobs: JobWithStatus[];
}

interface ChartData {
  time: string;
  completed: number;
  failed: number;
  total: number;
}

interface TaskData {
  task: string;
  count: number;
  success_rate: number;
}

export function Analytics({ jobs }: AnalyticsProps) {
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [taskData, setTaskData] = useState<TaskData[]>([]);

  useEffect(() => {
    // Generate hourly data for the last 24 hours
    const now = new Date();
    const hours = Array.from({ length: 24 }, (_, i) => {
      const hour = subHours(now, 23 - i);
      return {
        time: format(hour, 'HH:mm'),
        hour,
        completed: 0,
        failed: 0,
        total: 0,
      };
    });

    // Count jobs by hour
    jobs.forEach(job => {
      const jobTime = new Date(job.completed_at || job.failed_at || job.created_at);
      const hourData = hours.find(h => 
        jobTime.getHours() === h.hour.getHours() && 
        isAfter(jobTime, subHours(h.hour, 1))
      );
      
      if (hourData) {
        hourData.total++;
        if (job.status === 'completed') hourData.completed++;
        if (job.status === 'failed') hourData.failed++;
      }
    });

    setChartData(hours);

    // Generate task analytics
    const taskStats = jobs.reduce((acc, job) => {
      if (!acc[job.task_identifier]) {
        acc[job.task_identifier] = { total: 0, completed: 0, failed: 0 };
      }
      acc[job.task_identifier].total++;
      if (job.status === 'completed') acc[job.task_identifier].completed++;
      if (job.status === 'failed') acc[job.task_identifier].failed++;
      return acc;
    }, {} as Record<string, { total: number; completed: number; failed: number }>);

    const taskDataArray = Object.entries(taskStats)
      .map(([task, stats]) => ({
        task,
        count: stats.total,
        success_rate: stats.total > 0 ? (stats.completed / stats.total) * 100 : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    setTaskData(taskDataArray);
  }, [jobs]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Job Processing Trends</CardTitle>
          <p className="text-sm text-muted-foreground">Last 24 hours</p>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 12 }}
                tickLine={false}
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                tickLine={false}
              />
              <Tooltip 
                labelFormatter={(label) => `Time: ${label}`}
                formatter={(value, name) => [value, name === 'completed' ? 'Completed' : name === 'failed' ? 'Failed' : 'Total']}
              />
              <Line 
                type="monotone" 
                dataKey="completed" 
                stroke="hsl(var(--success))" 
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
              <Line 
                type="monotone" 
                dataKey="failed" 
                stroke="hsl(var(--destructive))" 
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Task Distribution</CardTitle>
          <p className="text-sm text-muted-foreground">Job count by task type</p>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={taskData} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                type="number"
                tick={{ fontSize: 12 }}
                tickLine={false}
              />
              <YAxis 
                type="category"
                dataKey="task" 
                tick={{ fontSize: 12 }}
                tickLine={false}
                width={100}
              />
              <Tooltip 
                formatter={(value, name) => [
                  name === 'count' ? `${value} jobs` : `${value.toFixed(1)}%`,
                  name === 'count' ? 'Total Jobs' : 'Success Rate'
                ]}
              />
              <Bar 
                dataKey="count" 
                fill="hsl(var(--primary))" 
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-lg">Task Success Rates</CardTitle>
          <p className="text-sm text-muted-foreground">Success percentage by task type</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {taskData.map((task) => (
              <div key={task.task} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <code className="text-sm bg-muted px-2 py-1 rounded font-mono">
                    {task.task}
                  </code>
                  <span className="text-sm text-muted-foreground">
                    {task.count} jobs
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-32 bg-muted rounded-full h-2">
                    <div 
                      className="h-2 rounded-full bg-success transition-all duration-300"
                      style={{ width: `${task.success_rate}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium w-12 text-right">
                    {task.success_rate.toFixed(0)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}