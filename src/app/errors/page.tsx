"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Filter, Bug } from "lucide-react";
import { Button } from "@/components/ui/button";

const mockErrors = [
  {
    id: "ERR-001",
    domain: "CAT",
    skill: "QA / Percentages",
    type: "Concept",
    cause: "Didn't recognize ratio pattern",
    correction: "Use ratio method instead of direct x",
    repeated: false,
    date: "Sep 4, 2026"
  },
  {
    id: "ERR-002",
    domain: "CAT",
    skill: "VARC / RC",
    type: "Reading",
    cause: "Rushed the options",
    correction: "Eliminate extreme options first",
    repeated: true,
    date: "Sep 4, 2026"
  },
  {
    id: "ERR-003",
    domain: "Data Science",
    skill: "Pandas",
    type: "Syntax",
    cause: "Forgot inplace=True",
    correction: "Re-assign variable or use inplace",
    repeated: false,
    date: "Sep 3, 2026"
  },
  {
    id: "ERR-004",
    domain: "English",
    skill: "Speaking",
    type: "Fluency",
    cause: "Overused 'like'",
    correction: "Pause intentionally instead of filling",
    repeated: true,
    date: "Sep 2, 2026"
  },
  {
    id: "ERR-005",
    domain: "CAT",
    skill: "DILR / Arrangement",
    type: "Strategy",
    cause: "Started wrong case",
    correction: "Build base table before cases",
    repeated: true,
    date: "Sep 1, 2026"
  }
];

export default function ErrorsPage() {
  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto w-full pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Universal Error Log</h1>
          <p className="text-muted-foreground mt-1">"Reduce repeated error categories."</p>
        </div>
        <div className="flex gap-2">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search errors..."
              className="w-full pl-8 bg-background"
            />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
          <Button className="gap-2">
            <Bug className="h-4 w-4" />
            Log Error
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="bg-muted/30 border-b">
          <CardTitle>Error Database</CardTitle>
          <CardDescription>
            Tracking mistakes across CAT, Data Science, and English.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="w-[100px]">Domain</TableHead>
                <TableHead>Skill</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="hidden md:table-cell">Root Cause</TableHead>
                <TableHead className="hidden md:table-cell">Correction</TableHead>
                <TableHead>Repeated</TableHead>
                <TableHead className="text-right">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockErrors.map((error) => (
                <TableRow key={error.id} className="hover:bg-muted/50">
                  <TableCell className="font-medium">{error.domain}</TableCell>
                  <TableCell>{error.skill}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={
                      error.type === 'Concept' ? 'bg-red-50 text-red-700 border-red-200' :
                      error.type === 'Strategy' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                      error.type === 'Syntax' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                      'bg-slate-50 text-slate-700 border-slate-200'
                    }>
                      {error.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground">{error.cause}</TableCell>
                  <TableCell className="hidden md:table-cell font-medium text-emerald-600">{error.correction}</TableCell>
                  <TableCell>
                    {error.repeated ? (
                      <Badge variant="destructive">Yes</Badge>
                    ) : (
                      <Badge variant="secondary">No</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground text-sm">{error.date}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
