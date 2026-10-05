"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateTaskStatus(taskId: string, completed: boolean) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: {
      skill: true,
      subSkill: true,
      project: {
        include: { tasks: true, domain: { include: { skills: true } } }
      }
    }
  });

  if (!task) throw new Error("Task not found");

  const updatedTask = await prisma.task.update({
    where: { id: taskId },
    data: { completed }
  });

  // Only apply mastery boosts if marking AS completed
  if (completed) {
    // 1. Skill Baseline Boost (+2)
    if (task.skillId && task.skill) {
      await prisma.skill.update({
        where: { id: task.skillId },
        data: { score: Math.min(100, task.skill.score + 2) }
      });
    }

    // 1.5 SubSkill Boost (+5)
    if (task.subSkillId && task.subSkill) {
      await prisma.subSkill.update({
        where: { id: task.subSkillId },
        data: { score: Math.min(100, task.subSkill.score + 5) }
      });
    }

    // 2. Project Completion Boost (+10)
    if (task.projectId && task.project) {
      // Check if all other tasks in this project are completed
      // Since we just updated THIS task, we check if the others in the DB are completed
      const otherTasks = task.project.tasks.filter(t => t.id !== taskId);
      const allOthersCompleted = otherTasks.every(t => t.completed);

      if (allOthersCompleted) {
        // Project is finished! Boost all skills in the domain by +10
        const domainSkills = task.project.domain.skills;
        for (const ds of domainSkills) {
          await prisma.skill.update({
            where: { id: ds.id },
            data: { score: Math.min(100, ds.score + 10) }
          });
        }
        
        // Also update project status to 100
        await prisma.project.update({
          where: { id: task.projectId },
          data: { status: 100 }
        });
      }
    }
  }

  revalidatePath('/today');
  revalidatePath('/projects');
  revalidatePath('/skills');
  revalidatePath('/dashboard');
  revalidatePath('/reviews');
  revalidatePath('/analytics');
  return updatedTask;
}

export async function updateTaskTitle(taskId: string, title: string) {
  const result = await prisma.task.update({
    where: { id: taskId },
    data: { title }
  });
  revalidatePath('/today');
  revalidatePath('/projects');
  revalidatePath('/reviews');
  return result;
}

export async function deleteTask(taskId: string) {
  const result = await prisma.task.delete({
    where: { id: taskId }
  });
  revalidatePath('/today');
  revalidatePath('/projects');
  revalidatePath('/reviews');
  return result;
}
