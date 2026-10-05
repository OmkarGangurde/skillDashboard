"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function deleteGoal(goalId: string) {
  const result = await prisma.goal.delete({
    where: { id: goalId }
  });
  revalidatePath('/goals');
  revalidatePath('/dashboard');
  return result;
}
