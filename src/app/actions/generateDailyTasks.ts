"use server";

import { generateObject } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

const google = createGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const DailyTasksSchema = z.object({
  tasks: z.array(z.object({
    skillId: z.string().describe("The exact ID of the skill this task is associated with"),
    subSkillName: z.string().optional().describe("The name of a specific sub-skill if applicable"),
    title: z.string().describe("Clear, actionable title of the task"),
    type: z.enum(["deliberate_practice", "review", "learning", "project_deliverable"]),
    difficulty: z.number().min(1).max(5).describe("Difficulty level from 1 to 5"),
    estimatedMinutes: z.number().describe("Estimated time in minutes (e.g., 15, 30, 45, 60)")
  })).describe("List of 5 to 20 daily tasks based on the provided skills")
});

export async function generateDailyTasks(maxTimeHours: number = 1) {
  const maxTimeMinutes = maxTimeHours * 60;

  try {
    const activeSkills = await prisma.skill.findMany({
      where: { score: { lt: 100 } },
      include: {
        subSkills: true,
        domain: true
      },
      take: 5, // Just top 5 to keep context reasonable
      orderBy: { level: 'asc' } // Learn beginner skills first
    });

    if (activeSkills.length === 0) {
      return { success: false, error: "No active skills found to generate tasks for." };
    }

    const contextStr = activeSkills.map(skill => {
      // If score is > 80, it's basically learned, need review. If score is low, need to learn.
      const status = skill.score > 80 ? "Needs Review" : (skill.score > 20 ? "In Progress" : "New/Learning");
      return `Domain: ${skill.domain.name} | Skill [ID: ${skill.id}]: ${skill.name} (Score: ${Math.round(skill.score)}% - ${status})
       SubSkills: ${skill.subSkills.map(s => s.name).join(", ")}`;
    }).join("\n");

    const { object } = await generateObject({
      // @ts-ignore
      model: google('gemini-3.6-flash'),
      schema: DailyTasksSchema,
      prompt: `You are a learning coach designing a daily study/practice plan for the user.
      Here are the user's current active skills and their progress:
      
      ${contextStr}
      
      Generate daily tasks tailored to this specific progress state. 
      - For 'New/Learning' skills, generate simple 'learning' or 'deliberate_practice' tasks.
      - For 'Needs Review' or 'In Progress' skills, generate 'review' or 'deliberate_practice' tasks.
      
      CRITICAL CONSTRAINT: 
      The user only has ${maxTimeHours} hour(s) today (${maxTimeMinutes} minutes total).
      The SUM of 'estimatedMinutes' across ALL generated tasks MUST NOT EXCEED ${maxTimeMinutes} minutes.
      Generate fewer tasks if necessary to respect this limit.
      
      You MUST assign each task to the exact 'Skill ID' provided in the context above.
      
      Output exactly matching the JSON schema.`,
    });

    // Save the generated tasks to the database
    for (const taskData of object.tasks) {
      // Optionally find the SubSkill ID if a subskill name was generated
      let subSkillId = null;
      if (taskData.subSkillName) {
        const subSkill = await prisma.subSkill.findFirst({
          where: { skillId: taskData.skillId, name: taskData.subSkillName }
        });
        if (subSkill) subSkillId = subSkill.id;
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      await prisma.task.create({
        data: {
          skillId: taskData.skillId,
          subSkillId: subSkillId,
          title: taskData.title,
          type: taskData.type,
          difficulty: taskData.difficulty,
          estimatedMinutes: taskData.estimatedMinutes,
          completed: false,
          date: today
        }
      });
    }

    revalidatePath('/today');
    revalidatePath('/dashboard');
    revalidatePath('/reviews');

    return { success: true, tasks: object.tasks };
  } catch (error: any) {
    console.error("Task generation error:", error);
    return { success: false, error: error.message || String(error) };
  }
}
