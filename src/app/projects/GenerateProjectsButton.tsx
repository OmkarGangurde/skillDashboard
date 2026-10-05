"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Wand2 } from "lucide-react";
import { generateWeeklyProjects } from "../actions/generateWeeklyProjects";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { LoadingMessages } from "@/components/ui/loading-messages";

export default function GenerateProjectsButton() {
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  const handleGenerate = async () => {
    setLoading(true);
    setIsOpen(true);
    try {
      const result = await generateWeeklyProjects();
      if (!result.success) {
        alert("Failed: " + result.error);
        setIsOpen(false);
        return;
      }
      setIsOpen(false);
      router.refresh();
    } catch (e: any) {
      console.error(e);
      alert("Failed to generate projects: " + (e.message || String(e)));
      setIsOpen(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button onClick={handleGenerate} disabled={loading} className="gap-2">
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
        {loading ? "Generating..." : "Generate Weekly Projects"}
      </Button>

      <Dialog open={isOpen} onOpenChange={(open) => { if (!loading) setIsOpen(open); }}>
        <DialogContent className="sm:max-w-md">
          {loading && (
            <LoadingMessages 
              messages={[
                "Reviewing your mastered skills...",
                "Brainstorming practical applications...",
                "Designing hands-on deliverables...",
                "Structuring your weekly project...",
                "Almost ready..."
              ]}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
