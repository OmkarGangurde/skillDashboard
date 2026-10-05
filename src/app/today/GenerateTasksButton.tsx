"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Wand2 } from "lucide-react";
import { generateDailyTasks } from "../actions/generateDailyTasks";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { LoadingMessages } from "@/components/ui/loading-messages";

export default function GenerateTasksButton({ disabled }: { disabled?: boolean }) {
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [hours, setHours] = useState("1");
  const router = useRouter();

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const result = await generateDailyTasks(parseFloat(hours) || 1);
      if (!result.success) {
        alert("Failed to generate tasks. Error: " + result.error);
      } else {
        setIsOpen(false);
        router.refresh();
      }
    } catch (e: any) {
      console.error(e);
      alert("Failed to generate tasks. Error: " + (e.message || "Unknown error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button disabled={disabled || loading} className="gap-2" onClick={() => setIsOpen(true)}>
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
        {loading ? "Generating..." : "Generate Today's Plan"}
      </Button>
      <Dialog open={isOpen} onOpenChange={(open) => { if (!loading) setIsOpen(open); }}>
      <DialogContent>
        {loading ? (
          <LoadingMessages 
            messages={[
              "Analyzing your skill progress...",
              "Your AI Coach is personalizing your plan...",
              "Selecting the best tasks for today...",
              "Optimizing for maximum skill retention...",
              "Almost there..."
            ]}
          />
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Generate Daily Plan</DialogTitle>
              <DialogDescription>
                How much time do you have to study today? (in hours)
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <input
                type="number"
                min="0.5"
                step="0.5"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button onClick={handleGenerate}>
                Generate
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
    </>
  );
}
