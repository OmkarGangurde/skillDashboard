import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { calculateNextReviewDate } from "@/lib/spacedRepetition";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { taskId, skillId, difficulty, focus, accuracy, errorType, reflection } = body;

    if (!skillId) {
      return NextResponse.json({ error: "Missing skillId" }, { status: 400 });
    }

    // 1. Get current skill data
    const skill = await prisma.skill.findUnique({
      where: { id: skillId },
      include: { tasks: { orderBy: { createdAt: 'desc' }, take: 1 } }
    });

    if (!skill) {
      return NextResponse.json({ error: "Skill not found" }, { status: 404 });
    }

    // 2. Create the Practice Session record
    const session = await prisma.practiceSession.create({
      data: {
        skillId: skill.id,
        durationMin: 50, // default or from request
        difficulty,
        accuracy,
        focus: Array.isArray(focus) ? focus[0] : focus, // handle slider array output
        confidence: 0.5, // default or from request
        reflection
      }
    });

    // 3. Log Error if applicable
    if (errorType && errorType !== "none") {
      await prisma.errorLog.create({
        data: {
          sessionId: session.id,
          errorType: errorType,
          cause: reflection || "Not specified"
        }
      });
    }

    // 4. Update Skill Metrics (Scoring and Spaced Repetition)
    
    // Smooth the error rate: 70% historical, 30% current session
    const currentErrorRate = (100 - accuracy) / 100;
    const newErrorRate = (skill.errorRate * 0.7) + (currentErrorRate * 0.3);

    // Calculate new mastery score (simple progression based on accuracy & difficulty)
    // A high accuracy on a high difficulty task increases score more.
    const scoreBoost = accuracy >= 80 ? (difficulty * 0.5) : (accuracy < 50 ? -1 : 0);
    const newScore = Math.min(Math.max(skill.score + scoreBoost, 0), 100);

    // Determine interval (assume last interval is derived from nextReview date difference)
    let currentIntervalDays = 1;
    if (skill.nextReview) {
      const msDiff = skill.nextReview.getTime() - new Date().getTime();
      currentIntervalDays = Math.max(1, Math.round(msDiff / (1000 * 3600 * 24)));
    }
    
    const nextReviewDate = calculateNextReviewDate({
      accuracy,
      currentIntervalDays
    });

    // Update Skill
    await prisma.skill.update({
      where: { id: skill.id },
      data: {
        score: newScore,
        errorRate: newErrorRate,
        lastPracticed: new Date(),
        nextReview: nextReviewDate,
        level: newScore >= 80 ? 4 : newScore >= 60 ? 3 : newScore >= 40 ? 2 : 1 // Auto-leveling
      }
    });

    return NextResponse.json({ success: true, newScore, nextReviewDate });

  } catch (error: any) {
    console.error("Practice Logging Error:", error);
    return NextResponse.json({ error: "Failed to log practice session" }, { status: 500 });
  }
}
