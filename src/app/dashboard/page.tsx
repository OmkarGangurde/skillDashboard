import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Target, BookOpen, Clock, Activity, ArrowUpRight, Flame } from "lucide-react";
import prisma from "@/lib/prisma";

export default async function Dashboard() {
  // Fetch real data
  const user = await prisma.user.findFirst();
  const domains = await prisma.domain.findMany({ include: { skills: true } });
  const goals = await prisma.goal.findMany();
  const activeSkillsCount = domains.reduce((acc, d) => acc + d.skills.length, 0);

  // Top focus areas - skills with lowest scores or highest importance
  const topSkills = await prisma.skill.findMany({
    orderBy: [
      { importance: 'desc' },
      { score: 'asc' }
    ],
    take: 4,
    include: { domain: true }
  });

  // Calculate Realtime Metrics
  // 1. Practice Hours this month
  const firstDayOfMonth = new Date();
  firstDayOfMonth.setDate(1);
  firstDayOfMonth.setHours(0, 0, 0, 0);

  const sessionsThisMonth = await prisma.practiceSession.findMany({
    where: { createdAt: { gte: firstDayOfMonth } },
    select: { durationMin: true }
  });
  const practiceHours = (sessionsThisMonth.reduce((acc, s) => acc + s.durationMin, 0) / 60).toFixed(1);

  // 2. Learning Velocity (Tasks this week vs last week)
  const today = new Date();
  const aWeekAgo = new Date(today);
  aWeekAgo.setDate(today.getDate() - 7);
  const twoWeeksAgo = new Date(today);
  twoWeeksAgo.setDate(today.getDate() - 14);

  const tasksThisWeek = await prisma.task.count({
    where: { completed: true, updatedAt: { gte: aWeekAgo } }
  });
  const tasksLastWeek = await prisma.task.count({
    where: { completed: true, updatedAt: { gte: twoWeeksAgo, lt: aWeekAgo } }
  });
  const velocityDiff = tasksThisWeek - tasksLastWeek;

  // 3. Current Streak
  const recentTasks = await prisma.task.findMany({
    where: { completed: true },
    orderBy: { updatedAt: 'desc' },
    select: { updatedAt: true }
  });
  const recentSessions = await prisma.practiceSession.findMany({
    orderBy: { createdAt: 'desc' },
    select: { createdAt: true }
  });
  
  const allActivityDates = [
    ...recentTasks.map(t => new Date(t.updatedAt).setHours(0,0,0,0)),
    ...recentSessions.map(s => new Date(s.createdAt).setHours(0,0,0,0))
  ];
  
  let streak = 0;
  let currentCheckDate = new Date();
  currentCheckDate.setHours(0,0,0,0);
  
  const uniqueDates = new Set(allActivityDates);
  // Also check yesterday in case they haven't practiced yet today
  let yesterday = new Date(currentCheckDate);
  yesterday.setDate(yesterday.getDate() - 1);
  
  if (uniqueDates.has(currentCheckDate.getTime())) {
     while (uniqueDates.has(currentCheckDate.getTime())) {
        streak++;
        currentCheckDate.setDate(currentCheckDate.getDate() - 1);
     }
  } else if (uniqueDates.has(yesterday.getTime())) {
     currentCheckDate = yesterday;
     while (uniqueDates.has(currentCheckDate.getTime())) {
        streak++;
        currentCheckDate.setDate(currentCheckDate.getDate() - 1);
     }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome back{user?.name ? `, ${user.name}` : ''} 👋</h1>
          <p className="text-muted-foreground mt-1">Here is a summary of your learning velocity and goals.</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Learning Velocity</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tasksThisWeek} <span className="text-sm font-normal text-muted-foreground">tasks/wk</span></div>
            <p className="text-xs text-muted-foreground">
              {velocityDiff >= 0 ? (
                <span className="text-emerald-500 inline-flex items-center"><ArrowUpRight className="h-3 w-3 mr-1"/>+{velocityDiff}</span>
              ) : (
                <span className="text-red-500 inline-flex items-center">{velocityDiff}</span>
              )}
              {" "}from last week
            </p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Skills</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeSkillsCount}</div>
            <p className="text-xs text-muted-foreground">Across {domains.length} domains</p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Practice Hours</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{practiceHours} h</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
            <Flame className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{streak} days</div>
            <p className="text-xs text-muted-foreground">Keep it up!</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle>Top Focus Areas</CardTitle>
            <CardDescription>Skills with the highest priority for you.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {topSkills.length === 0 && (
              <div className="text-sm text-muted-foreground">No active skills found. Generate a domain plan first!</div>
            )}
            {topSkills.map((skill, index) => {
              const colors = [
                { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200", hover: "hover:bg-blue-100" },
                { bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200", hover: "hover:bg-purple-100" },
                { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", hover: "hover:bg-emerald-100" },
              ];
              const color = colors[index % colors.length];

              return (
                <div key={skill.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className={`${color.bg} ${color.text} ${color.hover} ${color.border}`}>
                        {skill.domain.name}
                      </Badge>
                      <span className="text-sm font-medium">{skill.name}</span>
                    </div>
                    <span className="text-sm font-medium">{Math.round(skill.score)}% Mastery</span>
                  </div>
                  <Progress value={skill.score} className="h-2" />
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="col-span-3 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle>Primary Goals</CardTitle>
            <CardDescription>Your long-term north stars.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {goals.length === 0 && (
              <div className="text-sm text-muted-foreground">No goals found. Generating a domain will create your first goal.</div>
            )}
            {goals.map(goal => (
              <div key={goal.id} className="flex items-start gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50">
                <div className="mt-0.5 rounded-full bg-primary/10 p-2">
                  <Target className="h-4 w-4 text-primary" />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-medium leading-none">{goal.title}</span>
                  <span className="text-xs text-muted-foreground">{goal.description || "Active Goal"}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
