"use server";

import { generateObject } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

const google = createGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const WeeklyProjectsSchema = z.object({
  projects: z.array(z.object({
    domainId: z.string().describe("The exact ID of the domain this project belongs to"),
    title: z.string().describe("Clear, concise project title"),
    description: z.string().describe("What the project is and why it's valuable"),
    deliverables: z.array(z.string()).describe("A list of concrete deliverables to complete the project (3-6 items)")
  })).describe("List of 1 to 3 projects based on the provided skills")
});

export async function generateWeeklyProjects() {
  try {
    // Fetch only COMPLETED skills to give AI context (score >= 80)
    const completedSkills = await prisma.skill.findMany({
      where: { score: { gte: 80 } },
      include: {
        subSkills: true,
        domain: true
      },
      take: 10,
      orderBy: { score: 'desc' }
    });

    if (completedSkills.length === 0) {
      return { success: false, error: "No completed skills found. You must complete at least one skill (score >= 80%) before generating projects." };
    }

    const contextStr = completedSkills.map(skill => (
      `Domain [ID: ${skill.domain.id}]: ${skill.domain.name} | Skill: ${skill.name} (Score: ${Math.round(skill.score)}%)
       SubSkills: ${skill.subSkills.map(s => s.name).join(", ")}`
    )).join("\n");

    const { object } = await generateObject({
      // @ts-ignore
      model: google('gemini-3.6-flash'),
      schema: WeeklyProjectsSchema,
      prompt: `You are a learning coach designing weekly project-based learning assignments for the user.
      Here are the user's current skills and their progress (0-100%):
      
      ${contextStr}
      
      Generate 1 to 3 highly practical weekly projects that apply these skills.
      You MUST assign each project to the exact 'Domain ID' provided in the context above.
      
      Output exactly matching the JSON schema.`,
    });

    // Save the generated projects and their deliverable tasks to the database
    for (const projData of object.projects) {
      const project = await prisma.project.create({
        data: {
          domainId: projData.domainId,
          title: projData.title,
          description: projData.description,
          status: 0
        }
      });

      // Create tasks for the deliverables
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      for (const deliverable of projData.deliverables) {
        await prisma.task.create({
          data: {
            projectId: project.id,
            title: deliverable,
            type: "project_deliverable",
            difficulty: 3,
            estimatedMinutes: 60,
            completed: false,
            date: today
          }
        });
      }
    }

    revalidatePath('/projects');
    revalidatePath('/today');
    revalidatePath('/dashboard');
    revalidatePath('/reviews');

    return { success: true, projects: object.projects };
  } catch (error: any) {
    console.error("Project generation error:", error);
    return { success: false, error: error.message || String(error) };
  }
}
