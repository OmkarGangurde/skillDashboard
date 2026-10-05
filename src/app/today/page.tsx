import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Play, CheckCircle2, AlertCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import prisma from "@/lib/prisma";

import GenerateTasksButton from "./GenerateTasksButton";
import TaskListClient from "./TaskListClient";

export const maxDuration = 60; // 60 seconds timeout

export default async function TodayPage() {
  // Fetch tasks for today.
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tasks = await prisma.task.findMany({
    where: {
      date: { gte: today }
    },
    take: 50,
    include: {
      skill: {
        include: {
          domain: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto w-full pb-12">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Today's Focus</h1>
          <p className="text-muted-foreground mt-1">
            "Your learning velocity is determined by the quality of your focus."
          </p>
        </div>
        <div className="flex items-center gap-4 text-right">
          <GenerateTasksButton />
          <div>
            <div className="text-2xl font-bold">{tasks.filter(t => !t.completed).length}</div>
            <div className="text-sm text-muted-foreground">Remaining</div>
          </div>
        </div>
      </div>

      <TaskListClient initialTasks={tasks} />


    </div>
  );
}
