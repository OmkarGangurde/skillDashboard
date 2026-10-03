import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import prisma from "@/lib/prisma";
import GenerateProjectsButton from "./GenerateProjectsButton";
import ProjectListClient from "./ProjectListClient";

export default async function ProjectsPage() {
  // Fetch real projects with their tasks (deliverables)
  const projects = await prisma.project.findMany({
    include: {
      tasks: {
        orderBy: { createdAt: 'asc' }
      },
      domain: true
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto w-full pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Projects & Portfolio</h1>
          <p className="text-muted-foreground mt-1">"The transition from student to practitioner."</p>
        </div>
        <div className="flex gap-2">
          <GenerateProjectsButton />
          <Button variant="outline" className="gap-2">
            <Plus className="w-4 h-4" />
            New Project
          </Button>
        </div>
      </div>

      <ProjectListClient initialProjects={projects} />
    </div>
  );
}
