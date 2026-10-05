import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { ArrowRight, Calendar, PlayCircle, BarChart } from "lucide-react";
import prisma from "@/lib/prisma";
import Link from "next/link";

export default async function ReviewsPage() {
  // 1. Fetch skills for Daily Review (skills that have been touched but not mastered, ordered by lowest score)
  const skillsToReview = await prisma.skill.findMany({
    where: {
      score: { gt: 0, lt: 100 }
    },
    orderBy: [
      { score: 'asc' },
      { lastPracticed: 'asc' }
    ],
    take: 5,
    include: { domain: true }
  });

  // 2. Fetch Weekly Scorecard Data (Tasks in the last 7 days)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const weeklyTasks = await prisma.task.findMany({
    where: {
      date: { gte: sevenDaysAgo }
    }
  });

  const plannedMinutes = weeklyTasks.reduce((acc, task) => acc + task.estimatedMinutes, 0);
  const completedMinutes = weeklyTasks.filter(t => t.completed).reduce((acc, task) => acc + task.estimatedMinutes, 0);
  
  const plannedHours = (plannedMinutes / 60).toFixed(1);
  const completedHours = (completedMinutes / 60).toFixed(1);
  const executionRate = plannedMinutes > 0 ? Math.round((completedMinutes / plannedMinutes) * 100) : 0;

  // 3. Top 3 Failures (Weakest skills that have > 0 score)
  const weakestSkills = await prisma.skill.findMany({
    where: { score: { gt: 0, lt: 80 } },
    orderBy: { score: 'asc' },
    take: 3
  });

  // 4. Next Week Priorities (Skills that are next in line to be learned - level asc, score 0)
  const nextPriorities = await prisma.skill.findMany({
    where: { score: 0 },
    orderBy: { level: 'asc' },
    take: 3,
    include: { domain: true }
  });

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto w-full pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Spaced Repetition Engine</h1>
          <p className="text-muted-foreground mt-1">"You shouldn't learn something once and consider it finished."</p>
        </div>
      </div>

      <Tabs defaultValue="daily" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:w-[400px]">
          <TabsTrigger value="daily">Daily Reviews</TabsTrigger>
          <TabsTrigger value="weekly">Weekly Scorecard</TabsTrigger>
        </TabsList>
        
        {/* Daily Reviews Tab */}
        <TabsContent value="daily" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Due for Review</CardTitle>
              <CardDescription>Generated automatically based on your mastery scores and past practice.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {skillsToReview.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No skills due for review right now.</p>
                    <p className="text-sm">Start learning new skills on the Today page to build up your review queue!</p>
                  </div>
                ) : (
                  skillsToReview.map((skill) => (
                    <div key={skill.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors gap-4">
                      <div className="flex items-start space-x-3">
                        <BarChart className="w-5 h-5 mt-0.5 text-muted-foreground" />
                        <div className="grid gap-1.5 leading-none">
                          <label className="text-sm font-medium leading-none">{skill.name}</label>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <span>{skill.domain.name}</span> • 
                            <span className={skill.score < 50 ? "text-red-500 font-medium" : "text-amber-500 font-medium"}>
                              Mastery: {Math.round(skill.score)}%
                            </span>
                          </p>
                        </div>
                      </div>
                      <Link href="/today">
                        <Button size="sm" variant="outline" className="gap-2 w-full sm:w-auto">
                          <PlayCircle className="w-4 h-4" /> Practice Today
                        </Button>
                      </Link>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Weekly Scorecard Tab */}
        <TabsContent value="weekly" className="mt-6 space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="bg-muted/30">
                <CardTitle>Last 7 Days Execution</CardTitle>
                <CardDescription>Your consistency scorecard</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                <div className="flex justify-between items-end border-b pb-4">
                  <div>
                    <div className="text-sm text-muted-foreground font-medium">Planned Study</div>
                    <div className="text-xl">{plannedHours}h</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground font-medium">Completed</div>
                    <div className="text-xl">{completedHours}h</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-emerald-600 font-medium">Execution</div>
                    <div className="text-2xl font-bold">{executionRate}%</div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-sm font-bold uppercase text-muted-foreground">Current Skill Mastery (Active)</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {skillsToReview.slice(0, 3).map(skill => (
                      <div key={skill.id} className="flex justify-between border-b pb-2 col-span-2">
                        <span className="truncate pr-4">{skill.name}</span> 
                        <span className="font-bold text-emerald-600">{Math.round(skill.score)}%</span>
                      </div>
                    ))}
                    {skillsToReview.length === 0 && (
                      <span className="text-muted-foreground col-span-2">Not enough data yet.</span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card className="border-red-100">
                <CardHeader className="bg-red-50/50 pb-4">
                  <CardTitle className="text-red-700">Top 3 Weaknesses</CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  {weakestSkills.length > 0 ? (
                    <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                      {weakestSkills.map(skill => (
                        <li key={skill.id}>{skill.name} (Score: {Math.round(skill.score)}%)</li>
                      ))}
                    </ol>
                  ) : (
                    <p className="text-sm text-muted-foreground">No weaknesses identified yet.</p>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-primary text-primary-foreground border-none">
                <CardHeader className="pb-4">
                  <CardTitle className="text-primary-foreground">Next Week Priorities</CardTitle>
                </CardHeader>
                <CardContent>
                  {nextPriorities.length > 0 ? (
                    <>
                      <ol className="list-decimal list-inside space-y-2 font-medium">
                        {nextPriorities.map(skill => (
                          <li key={skill.id}>{skill.name}</li>
                        ))}
                      </ol>
                      <Link href="/today">
                        <Button variant="secondary" className="w-full mt-6 gap-2 text-primary">
                          Accept Priorities <ArrowRight className="w-4 h-4" />
                        </Button>
                      </Link>
                    </>
                  ) : (
                    <p className="text-sm text-primary-foreground/80">You've mastered everything! Time to add a new Domain.</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
