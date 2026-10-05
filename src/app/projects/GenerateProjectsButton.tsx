"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Wand2 } from "lucide-react";
import { generateWeeklyProjects } from "../actions/generateWeeklyProjects";
import { useRouter } from "next/navigation";

export default function GenerateProjectsButton() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const result = await generateWeeklyProjects();
      if (!result.success) {
        alert("Failed: " + result.error);
        return;
      }
      router.refresh();
    } catch (e: any) {
      console.error(e);
      alert("Failed to generate projects: " + (e.message || String(e)));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button onClick={handleGenerate} disabled={loading} className="gap-2">
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
      {loading ? "Generating..." : "Generate Weekly Projects"}
    </Button>
  );
}
