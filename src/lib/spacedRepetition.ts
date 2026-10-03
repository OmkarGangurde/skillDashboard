/**
 * Spaced Repetition Engine
 * Based on the Day 0 → Day 1 → Day 3 → Day 7 → Day 14 → Day 30 → Day 60 progression.
 */

const INTERVALS = [1, 3, 7, 14, 30, 60];

export interface ReviewFeedback {
  accuracy: number; // 0 to 100
  currentIntervalDays: number;
}

/**
 * Calculates the number of days until the next review is due.
 */
export function calculateNextReviewInterval(feedback: ReviewFeedback): number {
  const { accuracy, currentIntervalDays } = feedback;
  
  // Find current position in the interval sequence
  const currentIndex = INTERVALS.findIndex(val => val >= currentIntervalDays);
  const actualIndex = currentIndex === -1 ? INTERVALS.length - 1 : currentIndex;

  if (accuracy >= 90) {
    // Perfect performance: Move to the next interval
    const nextIndex = Math.min(actualIndex + 1, INTERVALS.length - 1);
    return INTERVALS[nextIndex];
  } else if (accuracy >= 75) {
    // Good performance: Stay at the current interval
    return INTERVALS[actualIndex];
  } else if (accuracy >= 60) {
    // Mediocre performance: Drop down one interval
    const prevIndex = Math.max(actualIndex - 1, 0);
    return INTERVALS[prevIndex];
  } else {
    // Poor performance: Reset to Day 1
    return INTERVALS[0];
  }
}

/**
 * Calculates the exact Date for the next review
 */
export function calculateNextReviewDate(feedback: ReviewFeedback): Date {
  const daysUntilNext = calculateNextReviewInterval(feedback);
  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + daysUntilNext);
  return nextDate;
}
