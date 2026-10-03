import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import prisma from "@/lib/prisma";
import { CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { format } from "date-fns";

export default async function TaskArchivePage() {
  const tasks = await prisma.task.findMany({
    include: {
      skill: { include: { domain: true } },
      project: true
    },
    orderBy: { date: 'desc' }
  });

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto w-full pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Task History</h1>
          <p className="text-muted-foreground mt-1">Review all past and current tasks.</p>
        </div>
      </div>

      <div className="grid gap-4">
        {tasks.length === 0 && (
          <div className="text-center p-12 border border-dashed rounded-lg text-muted-foreground">
            No tasks found.
          </div>
        )}

        {tasks.map(task => {
          const domainName = task.skill?.domain.name || task.project?.title || "Unknown Domain";
          
          return (
            <Card key={task.id} className="hover:bg-muted/50 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between py-4">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    ) : task.reasonNotCompleted ? (
                      <XCircle className="w-5 h-5 text-red-500" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-amber-500" />
                    )}
                    <CardTitle className="text-lg">{task.title}</CardTitle>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Badge variant="secondary">{format(new Date(task.date), "PPP")}</Badge>
                    <span>•</span>
                    <span className="font-medium">{domainName}</span>
                    {task.skill && <span>• {task.skill.name}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {task.performancePenalty ? (
                    <Badge variant="destructive">Penalty: {task.performancePenalty}%</Badge>
                  ) : null}
                </div>
              </CardHeader>
              {task.reasonNotCompleted && (
                <CardContent className="py-0 pb-4">
                  <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md">
                    <span className="font-semibold">Reason Missed:</span> {task.reasonNotCompleted}
                  </div>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
