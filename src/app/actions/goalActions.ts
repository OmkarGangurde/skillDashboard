"use server";

import prisma from "@/lib/prisma";

export async function deleteGoal(goalId: string) {
  return await prisma.goal.delete({
    where: { id: goalId }
  });
}
