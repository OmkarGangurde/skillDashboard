export interface SkillMetrics {
  masteryScore: number; // 0 to 100
  importance: number; // 0.0 to 1.0 (e.g. 0.9 for high priority)
  lastPracticedAt: Date | null;
  errorRate: number; // 0.0 to 1.0 (historical error rate)
}

/**
 * Calculates the priority score for a skill to determine if it should be practiced today.
 * Formula from framework.txt: Priority = Weakness × Importance × Recency × ErrorRate
 */
export function calculateSkillPriority(metrics: SkillMetrics): number {
  // 1. Weakness: Inversely proportional to mastery (1.0 = completely weak, 0.0 = fully mastered)
  const weakness = 1 - (metrics.masteryScore / 100);
  
  // 2. Importance: User defined, fallback to 0.5 if not set
  const importance = metrics.importance > 0 ? metrics.importance : 0.5;
  
  // 3. Recency: Higher multiplier if it hasn't been practiced recently
  let recency = 1.0;
  if (metrics.lastPracticedAt) {
    const daysSincePractice = (new Date().getTime() - metrics.lastPracticedAt.getTime()) / (1000 * 3600 * 24);
    
    if (daysSincePractice === 0) {
      recency = 0.1; // Just practiced, very low priority to practice again today
    } else if (daysSincePractice < 3) {
      recency = 0.5;
    } else if (daysSincePractice < 7) {
      recency = 0.8;
    } else {
      recency = 1.0; // Needs review
    }
  }

  // 4. Error Rate: Higher error rate means it needs more practice.
  // We use a baseline of 0.1 so even skills with 0 error rate can still be reviewed.
  const baseErrorRate = Math.max(metrics.errorRate, 0.1);

  // Final Priority Calculation
  const priority = weakness * importance * recency * baseErrorRate;
  
  return priority;
}
