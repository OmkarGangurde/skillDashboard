import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Target, Trophy, Clock, Flag } from "lucide-react";
import prisma from "@/lib/prisma";
import DeleteGoalButton from "./DeleteGoalButton";

export default async function GoalsPage() {
  const goals = await prisma.goal.findMany({
    include: {
      domains: {
        include: {
          skills: true,
          projects: {
            include: {
              tasks: true
            }
          }
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto w-full pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Objectives & Goals</h1>
          <p className="text-muted-foreground mt-1">Track your macro progress across your main pillars.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {goals.length === 0 && (
          <div className="col-span-2 text-center p-12 border border-dashed rounded-lg text-muted-foreground">
            <Target className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>You don't have any goals yet. Generate a domain in the Skill Trees tab to automatically create a goal.</p>
          </div>
        )}

        {goals.map((goal, idx) => {
          const colors = [
            { bg: "bg-blue-100", text: "text-blue-700", border: "hover:border-blue-300" },
            { bg: "bg-emerald-100", text: "text-emerald-700", border: "hover:border-emerald-300" },
            { bg: "bg-purple-100", text: "text-purple-700", border: "hover:border-purple-300" }
          ];
          const color = colors[idx % colors.length];

          // Calculate progress across all domains and skills
          let totalSkillScore = 0;
          let totalSkillsCount = 0;
          let projects: any[] = [];

          goal.domains.forEach(domain => {
            domain.skills.forEach(skill => {
              totalSkillScore += skill.score;
              totalSkillsCount++;
            });
            domain.projects.forEach(project => {
              projects.push(project);
            });
          });

          const overallCompletion = totalSkillsCount === 0 ? 0 : Math.round(totalSkillScore / totalSkillsCount);

          return (
            <Card key={goal.id} className={`${color.border} transition-colors ${goal.domains.length > 1 ? 'md:col-span-2' : ''}`}>
              <CardHeader className="flex flex-row items-start justify-between space-y-0">
                <div className="flex items-center gap-3">
                  <div className={`p-2 ${color.bg} ${color.text} rounded-lg`}>
                    <Flag className="w-6 h-6" />
                  </div>
                  <div>
                    <CardTitle>{goal.title}</CardTitle>
                    <CardDescription>{goal.description || "Track your journey to mastery."}</CardDescription>
                  </div>
                </div>
                <DeleteGoalButton goalId={goal.id} />
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex justify-between text-sm mb-2 font-medium">
                    <span>Overall Completion</span>
                    <span>{overallCompletion}%</span>
                  </div>
                  <Progress value={overallCompletion} className="h-2" />
                </div>

                <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Milestones (Projects)</h4>
                  
                  {projects.length === 0 && (
                    <p className="text-sm text-muted-foreground italic">No projects generated yet for this goal.</p>
                  )}

                  {projects.map(project => {
                    const completedTasks = project.tasks.filter((t: any) => t.completed).length;
                    const totalTasks = project.tasks.length;
                    const isCompleted = totalTasks > 0 && completedTasks === totalTasks;

                    return (
                      <div key={project.id} className="flex items-start space-x-3">
                        <Checkbox id={`proj-${project.id}`} checked={isCompleted} disabled />
                        <div className="grid gap-1.5 leading-none">
                          <label 
                            htmlFor={`proj-${project.id}`} 
                            className={`text-sm font-medium leading-none ${isCompleted ? 'line-through text-muted-foreground' : ''}`}
                          >
                            {project.title}
                          </label>
                          {!isCompleted && totalTasks > 0 && (
                            <p className="text-xs text-muted-foreground">{completedTasks} of {totalTasks} deliverables completed.</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
