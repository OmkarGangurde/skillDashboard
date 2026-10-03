import { generateText, tool } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { updateTaskStatus } from '@/app/actions/taskActions';
import { savePracticeSession } from '@/app/actions/savePracticeSession';

const google = createGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY || '',
});

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages } = await req.json();

  // Fetch today's tasks for context
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayTasks = await prisma.task.findMany({
    where: { 
      completed: false,
      date: { gte: today }
    },
    include: {
      skill: { include: { domain: true } },
      project: true
    }
  });

  const contextStr = todayTasks.map(t => {
    return `- [Task ID: ${t.id}] Title: "${t.title}" | Skill ID: ${t.skillId} (${t.skill?.name}) | Domain: ${t.skill?.domain?.name || t.project?.title}`;
  }).join("\n");

  const systemPrompt = `You are a strict, analytical Personal Learning Coach. 
The user is reporting their daily progress to you.

YOUR CONTEXT:
Here are the user's currently assigned INCOMPLETE tasks for today:
${contextStr}

YOUR DIRECTIVES:
1. Compare the user's report against ALL assigned tasks.
2. STRICT ACCOUNTABILITY: If the user DID NOT explicitly mention an assigned task, you MUST interrogate them and ask for their reason for missing it BEFORE you log any progress. Do not assume they missed it, ask them directly about the specific unmentioned task(s).
3. If the user's report is vague (e.g., "I studied Python"), ask them exactly which tasks they completed and how focused they were.
4. Once you have clear confirmation of completed tasks AND/OR reasons for missed tasks (and have asked about unmentioned ones), use your tools to log them into the database.
5. Once you have called a tool, summarize their day and INCLUDE the exact numbers and stats returned by the tool (e.g., "I've marked task X as complete and bumped your Mastery by +2").`;

  try {
    const result = await generateText({
      // @ts-ignore
      model: google('gemini-3.6-flash'),
      system: systemPrompt,
      messages,
      tools: {
        logCompletedProgress: tool({
          description: 'Log tasks that were completed, and optionally log detailed practice sessions if they did deep work.',
          parameters: z.object({
            completedTaskIds: z.array(z.string()).describe('Array of exact Task IDs that the user completed.'),
            practiceSessions: z.array(z.object({
              skillId: z.string().describe('Exact Skill ID practiced'),
              durationMin: z.number().describe('Duration in minutes'),
              focus: z.number().min(1).max(5).describe('Focus level 1-5'),
              difficulty: z.number().min(1).max(5).describe('Difficulty level 1-5'),
              accuracy: z.number().min(0).max(100).describe('Accuracy percentage (guess based on their confidence or report)'),
              reflection: z.string().describe('Summary of what they struggled with or learned')
            })).optional().describe('Detailed practice sessions to log')
          }),
          // @ts-ignore
          execute: async ({ completedTaskIds, practiceSessions }) => {
            // Process completed tasks
            for (const taskId of completedTaskIds) {
              await updateTaskStatus(taskId, true);
            }

            // Process practice sessions
            if (practiceSessions) {
              for (const session of practiceSessions) {
                await savePracticeSession(session);
              }
            }

            return { 
              success: true, 
              message: `Successfully marked ${completedTaskIds.length} tasks complete. SubSkill/Skill Mastery scores were bumped by +2 for each task (and potentially +10 if a project was finished). Logged ${practiceSessions?.length || 0} practice sessions.`
            };
          },
        }),
        logMissedTasks: tool({
          description: 'Record the user\'s excuse or reason for missing specific assigned tasks.',
          parameters: z.object({
            missedTasks: z.array(z.object({
              taskId: z.string().describe('Exact Task ID that was missed'),
              reason: z.string().describe('The excuse or reason provided by the user'),
              penalty: z.number().describe('A penalty percentage (e.g. 5) based on how weak the excuse is')
            }))
          }),
          // @ts-ignore
          execute: async ({ missedTasks }) => {
            for (const missed of missedTasks) {
              await prisma.task.update({
                where: { id: missed.taskId },
                data: {
                  reasonNotCompleted: missed.reason,
                  performancePenalty: missed.penalty
                }
              });
              
              // Optionally apply penalty to skill
              const task = await prisma.task.findUnique({ where: { id: missed.taskId } });
              if (task?.skillId && missed.penalty > 0) {
                 const skill = await prisma.skill.findUnique({ where: { id: task.skillId }});
                 if (skill) {
                   await prisma.skill.update({
                     where: { id: skill.id },
                     data: { score: Math.max(0, skill.score - missed.penalty) }
                   });
                 }
              }
            }
            return { success: true, message: `Logged reasons for ${missedTasks.length} missed tasks and applied penalties.` };
          }
        })
      },
    });

    return new Response(JSON.stringify({ 
      message: result.text,
      toolCalls: result.toolCalls
    }), { headers: { 'Content-Type': 'application/json' } });
  } catch (error: any) {
    console.error("AI Error:", error);
    return new Response(JSON.stringify({ 
      message: `I ran into a server error processing your response: ${error.message || "Unknown error"}` 
    }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}
