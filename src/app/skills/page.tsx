import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import prisma from "@/lib/prisma";
import NewDomainDialog from "./NewDomainDialog";
import DomainListClient from "./DomainListClient";

export default async function SkillsPage() {
  const domains = await prisma.domain.findMany({
    include: {
      skills: {
        include: {
          subSkills: true,
        },
        orderBy: { level: 'asc' } // Keep the roadmap order
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto w-full pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Skill Trees</h1>
          <p className="text-muted-foreground mt-1">
            "You should not aim to become an 'expert' in all three within 9 months."
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Search className="w-4 h-4 mr-2" />
            Find Skill
          </Button>
          <NewDomainDialog />
        </div>
      </div>

      <DomainListClient domains={domains} />
    </div>
  );
}
