"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { ArrowRight, Calendar, PlayCircle } from "lucide-react";

export default function ReviewsPage() {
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
              <CardDescription>Generated automatically based on your past practice performance.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex items-start space-x-3">
                    <Checkbox id="rev1" />
                    <div className="grid gap-1.5 leading-none">
                      <label htmlFor="rev1" className="text-sm font-medium leading-none">Statistics: Probability</label>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> Learned 3 days ago
                      </p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" className="gap-2 hidden sm:flex">
                    <PlayCircle className="w-4 h-4" /> Start Review
                  </Button>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex items-start space-x-3">
                    <Checkbox id="rev2" />
                    <div className="grid gap-1.5 leading-none">
                      <label htmlFor="rev2" className="text-sm font-medium leading-none">SQL Joins</label>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> Learned 7 days ago
                      </p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" className="gap-2 hidden sm:flex">
                    <PlayCircle className="w-4 h-4" /> Start Review
                  </Button>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex items-start space-x-3">
                    <Checkbox id="rev3" />
                    <div className="grid gap-1.5 leading-none">
                      <label htmlFor="rev3" className="text-sm font-medium leading-none">Python Exceptions</label>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> Learned 14 days ago
                      </p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" className="gap-2 hidden sm:flex">
                    <PlayCircle className="w-4 h-4" /> Start Review
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Weekly Scorecard Tab */}
        <TabsContent value="weekly" className="mt-6 space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="bg-muted/30">
                <CardTitle>Week 04 Execution</CardTitle>
                <CardDescription>September 4 - September 10</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                <div className="flex justify-between items-end border-b pb-4">
                  <div>
                    <div className="text-sm text-muted-foreground font-medium">Planned Study</div>
                    <div className="text-xl">36h</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground font-medium">Completed</div>
                    <div className="text-xl">33.5h</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-emerald-600 font-medium">Execution</div>
                    <div className="text-2xl font-bold">93%</div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-sm font-bold uppercase text-muted-foreground">Skill Improvement</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex justify-between border-b pb-2"><span>CAT Accuracy</span> <span className="font-bold text-emerald-600">71% → 76%</span></div>
                    <div className="flex justify-between border-b pb-2"><span>Python</span> <span className="font-bold text-emerald-600">62% → 70%</span></div>
                    <div className="flex justify-between border-b pb-2 col-span-2"><span>English Fillers (per min)</span> <span className="font-bold text-emerald-600">14 → 9</span></div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card className="border-red-100">
                <CardHeader className="bg-red-50/50 pb-4">
                  <CardTitle className="text-red-700">Top 3 Failures</CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                    <li>DILR Time Management</li>
                    <li>Python Debugging Workflow</li>
                    <li>English Fluency - Pauses</li>
                  </ol>
                </CardContent>
              </Card>

              <Card className="bg-primary text-primary-foreground border-none">
                <CardHeader className="pb-4">
                  <CardTitle className="text-primary-foreground">Next Week Priorities</CardTitle>
                </CardHeader>
                <CardContent>
                  <ol className="list-decimal list-inside space-y-2 font-medium">
                    <li>DILR + SQL Joins</li>
                    <li>Debugging specific Python errors</li>
                    <li>Shadowing practice (English)</li>
                  </ol>
                  <Button variant="secondary" className="w-full mt-6 gap-2">
                    Accept Priorities <ArrowRight className="w-4 h-4" />
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
