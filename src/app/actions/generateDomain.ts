"use server";

import { generateObject } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { z } from 'zod';

const google = createGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const DomainPlanSchema = z.object({
  domainName: z.string().describe("The name of the domain/subject being learned, e.g., Frontend Web Development"),
  domainDescription: z.string().describe("A brief description of what mastering this domain looks like"),
  skills: z.array(z.object({
    name: z.string().describe("Name of the core module/node, e.g., Internet Fundamentals, HTML, CSS"),
    importance: z.number().min(0.1).max(1.0).describe("Priority/Importance of this skill from 0.1 to 1.0"),
    subSkills: z.array(z.string()).describe("Specific topics/sub-nodes within this module (e.g., DNS, Semantic HTML, Grid)")
  })).describe("A strictly sequential roadmap of modules (nodes) to master this domain, mimicking roadmap.sh structure"),
});

export type GeneratedDomainPlan = z.infer<typeof DomainPlanSchema>;

export async function generateDomainPlan(prompt: string): Promise<GeneratedDomainPlan> {
    const { object } = await generateObject({
      // @ts-ignore
      model: google('gemini-3.6-flash'),
      schema: DomainPlanSchema,
    prompt: `You are an expert curriculum designer and learning coach. 
    The user wants to learn the following subject: "${prompt}".
    
    Create a highly structured, sequential roadmap for this domain mimicking the style of roadmap.sh.
    
    Rules:
    - Define a strict sequence of 'Skills' (which act as high-level modules/nodes on the roadmap).
    - Order them logically from beginner to advanced.
    - Break each core Skill down into 3-8 'SubSkills' (specific concepts or tools).
    - Do not include projects or daily tasks in this response. We are only building the core dependency tree/roadmap.
    
    Output exactly matching the requested JSON schema.`,
  });

  return object;
}
