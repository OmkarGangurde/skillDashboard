"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis, Line, LineChart, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, Activity, BarChart2, PieChart as PieChartIcon, GitMerge } from "lucide-react";

type AnalyticsClientProps = {
  learningVelocityData: any[];
  accuracyTrendData: any[];
  studyQualityData: any[];
  timeAllocationData: any[];
  metrics: {
    velocity: string;
    avgAccuracy: string;
    focusRatio: string;
    correlation: string;
  };
  subSkillData: any[];
  domainColors: Record<string, string>;
};

export default function AnalyticsClient({ 
  learningVelocityData, 
  accuracyTrendData, 
  studyQualityData,
  timeAllocationData,
  subSkillData,
  metrics,
  domainColors
}: AnalyticsClientProps) {
  
  // Dynamic config for accuracy trends based on active domains
  const accuracyConfig: Record<string, any> = {};
  Object.keys(domainColors).forEach(domainName => {
    accuracyConfig[domainName] = { label: domainName, color: domainColors[domainName] };
  });

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto w-full pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics & Trends</h1>
          <p className="text-muted-foreground mt-1">Measure improvement per unit of time.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Learning Velocity (This Month)</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.velocity}</div>
            <p className="text-xs text-muted-foreground">Tasks completed</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Accuracy</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">{metrics.avgAccuracy}</div>
            <p className="text-xs text-muted-foreground">Across all sessions</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Focus Quality</CardTitle>
            <BarChart2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{metrics.focusRatio}</div>
            <p className="text-xs text-muted-foreground">Deep work vs Total time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Focus-Accuracy Correlation</CardTitle>
            <GitMerge className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{metrics.correlation}</div>
            <p className="text-xs text-muted-foreground">Impact of focus on accuracy</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Learning Velocity</CardTitle>
            <CardDescription>Number of tasks completed per month</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              {learningVelocityData.length > 0 ? (
                <ChartContainer config={{ velocity: { label: "Tasks Completed", color: "hsl(var(--primary))" } }}>
                  <AreaChart data={learningVelocityData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorVelocity" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area type="monotone" dataKey="velocity" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorVelocity)" />
                  </AreaChart>
                </ChartContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground italic">No tasks completed yet.</div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Time Allocation by Domain</CardTitle>
            <CardDescription>Total practice hours logged per domain</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              {timeAllocationData.length > 0 ? (
                <ChartContainer config={accuracyConfig}>
                  <PieChart margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                    <Pie
                      data={timeAllocationData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      innerRadius={60}
                      label
                    >
                      {timeAllocationData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={domainColors[entry.name]} />
                      ))}
                    </Pie>
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <ChartLegend content={<ChartLegendContent />} />
                  </PieChart>
                </ChartContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground italic text-sm text-center">Complete practice sessions in the Today tab to see time allocation.</div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Study Quality</CardTitle>
            <CardDescription>Deep work hours vs Distracted hours</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              {studyQualityData.length > 0 ? (
                <ChartContainer config={{ 
                  deepWork: { label: "Deep Work", color: "#10b981" },
                  distracted: { label: "Distracted", color: "#ef4444" }
                }}>
                  <BarChart data={studyQualityData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <ChartLegend content={<ChartLegendContent />} />
                    <Bar dataKey="deepWork" stackId="a" fill="#10b981" radius={[0, 0, 4, 4]} />
                    <Bar dataKey="distracted" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ChartContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground italic text-sm text-center">Complete practice sessions in the Today tab to see focus quality.</div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Accuracy Trends</CardTitle>
            <CardDescription>Accuracy percentage across domains</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              {accuracyTrendData.length > 0 ? (
                <ChartContainer config={accuracyConfig}>
                  <LineChart data={accuracyTrendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="week" />
                    <YAxis domain={[0, 100]} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <ChartLegend content={<ChartLegendContent />} />
                    {Object.keys(domainColors).map(domainName => (
                      <Line key={domainName} type="monotone" dataKey={domainName} stroke={domainColors[domainName]} strokeWidth={2} dot={{ r: 4 }} />
                    ))}
                  </LineChart>
                </ChartContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground italic text-sm text-center">Complete practice sessions in the Today tab to see accuracy trends.</div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Subskills Analytics */}
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Top Subskills Mastery</CardTitle>
            <CardDescription>Highest scoring specific subskills across all domains</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              {subSkillData.length > 0 ? (
                <ChartContainer config={{ 
                  score: { label: "Mastery Score", color: "hsl(var(--primary))" } 
                }}>
                  <BarChart data={subSkillData} layout="vertical" margin={{ top: 10, right: 30, left: 40, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                    <XAxis type="number" domain={[0, 100]} hide />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} width={120} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="score" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]}>
                      {subSkillData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={domainColors[entry.domain] || "hsl(var(--primary))"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ChartContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground italic text-sm text-center">No subskills found. Create subskills and complete tasks to see mastery scores.</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
