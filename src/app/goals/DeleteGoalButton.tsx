"use client";

import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { deleteGoal } from "../actions/goalActions";
import { useRouter } from "next/navigation";

export default function DeleteGoalButton({ goalId }: { goalId: string }) {
  const router = useRouter();

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this Goal? This will also delete all associated domains, skills, and projects. This action cannot be undone.")) {
      await deleteGoal(goalId);
      router.refresh();
    }
  };

  return (
    <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={handleDelete}>
      <Trash2 className="w-5 h-5" />
    </Button>
  );
}
