"use server";

import prisma from "@/lib/prisma";

export async function savePracticeSession(data: {
  skillId?: string;
  difficulty: number;
  focus: number;
  accuracy: number;
  durationMin: number;
  reflection?: string;
  errorType?: string;
}) {
  // If no skill provided, we'll try to find a default one (or just use the first skill)
  let actualSkillId = data.skillId;
  
  if (!actualSkillId) {
    const firstSkill = await prisma.skill.findFirst();
    if (firstSkill) {
      actualSkillId = firstSkill.id;
    } else {
      throw new Error("No skills available to log session against");
    }
  }

  // Save the practice session
  const session = await prisma.practiceSession.create({
    data: {
      skillId: actualSkillId,
      difficulty: data.difficulty,
      focus: data.focus,
      accuracy: data.accuracy,
      durationMin: data.durationMin,
      reflection: data.reflection,
      confidence: 0.5 // Default since UI doesn't collect it yet
    }
  });

  // Calculate dynamic mastery boost
  // Boost = (Accuracy / 100) * (Difficulty / 3) * (Focus / 5) * 5
  // Example: 100% accuracy, difficulty 3 (normal), focus 5 (deep work) = 1 * 1 * 1 * 5 = +5% boost
  let boost = (data.accuracy / 100) * (data.difficulty / 3) * (data.focus / 5) * 5;
  
  // Ensure we don't accidentally subtract score, just minimum 0 boost
  boost = Math.max(0, boost);

  if (boost > 0) {
    const skill = await prisma.skill.findUnique({ where: { id: actualSkillId } });
    if (skill) {
      await prisma.skill.update({
        where: { id: actualSkillId },
        data: {
          score: Math.min(100, skill.score + boost),
          lastPracticed: new Date()
        }
      });
    }
  }

  return session;
}
