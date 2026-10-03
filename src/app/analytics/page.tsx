import prisma from "@/lib/prisma";
import AnalyticsClient from "./AnalyticsClient";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default async function AnalyticsPage() {
  const tasks = await prisma.task.findMany({
    where: { completed: true },
    select: { estimatedMinutes: true, updatedAt: true }
  });

  const sessions = await prisma.practiceSession.findMany({
    include: { skill: { include: { domain: true } } }
  });

  const allSubSkills = await prisma.subSkill.findMany({
    include: { skill: { include: { domain: true } } },
    orderBy: { score: 'desc' }
  });

  // --- Process Learning Velocity (Tasks completed per month) ---
  const tasksByMonth = new Map<string, number>();
  const currentMonth = new Date().getMonth();
  let tasksThisMonth = 0;

  tasks.forEach(task => {
    const month = MONTHS[task.updatedAt.getMonth()];
    tasksByMonth.set(month, (tasksByMonth.get(month) || 0) + 1);
    if (task.updatedAt.getMonth() === currentMonth) {
      tasksThisMonth++;
    }
  });

  // Convert to array of objects, sorted by month (simplified: just last 6 months)
  const learningVelocityData = [];
  for (let i = 5; i >= 0; i--) {
    let m = currentMonth - i;
    if (m < 0) m += 12;
    const monthName = MONTHS[m];
    learningVelocityData.push({
      month: monthName,
      velocity: tasksByMonth.get(monthName) || 0
    });
  }

  // --- Process Accuracy Trends (by week and domain) ---
  const weeksMap = new Map<string, Record<string, { totalAcc: number; count: number }>>();
  const domainColors: Record<string, string> = {};
  const palette = ["#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#ef4444"];
  let colorIdx = 0;

  let totalAccuracySum = 0;
  
  sessions.forEach(session => {
    // Determine week number (1-52)
    const date = session.updatedAt;
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
    const weekNum = Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
    const weekKey = `W${weekNum}`;

    const domainName = session.skill.domain.name;
    if (!domainColors[domainName]) {
      domainColors[domainName] = palette[colorIdx % palette.length];
      colorIdx++;
    }

    if (!weeksMap.has(weekKey)) weeksMap.set(weekKey, {});
    const weekData = weeksMap.get(weekKey)!;
    if (!weekData[domainName]) weekData[domainName] = { totalAcc: 0, count: 0 };
    
    weekData[domainName].totalAcc += session.accuracy;
    weekData[domainName].count += 1;
    
    totalAccuracySum += session.accuracy;
  });

  const accuracyTrendData = Array.from(weeksMap.entries()).map(([week, domainData]) => {
    const obj: any = { week };
    for (const [domain, data] of Object.entries(domainData)) {
      obj[domain] = Math.round(data.totalAcc / data.count);
    }
    return obj;
  }).sort((a, b) => {
    // sort by week number
    return parseInt(a.week.substring(1)) - parseInt(b.week.substring(1));
  }).slice(-5); // Keep last 5 weeks

  // --- Process Study Quality (by day of week) ---
  const daysMap = new Map<string, { deepWork: number; distracted: number }>();
  DAYS.forEach(day => daysMap.set(day, { deepWork: 0, distracted: 0 }));

  let totalDeepWorkMin = 0;
  let totalMin = 0;

  sessions.forEach(session => {
    const day = DAYS[session.updatedAt.getDay()];
    const isDeepWork = session.focus >= 4;
    const isDistracted = session.focus <= 2;
    
    // Duration is in minutes, we can chart it in hours for readability
    const durationHours = session.durationMin / 60;
    
    if (isDeepWork) {
      daysMap.get(day)!.deepWork += durationHours;
      totalDeepWorkMin += session.durationMin;
    } else if (isDistracted) {
      daysMap.get(day)!.distracted += durationHours;
    }
    
    totalMin += session.durationMin;
  });

  const studyQualityData = DAYS.map(day => ({
    day,
    deepWork: Number(daysMap.get(day)!.deepWork.toFixed(1)),
    distracted: Number(daysMap.get(day)!.distracted.toFixed(1))
  })).filter(d => d.deepWork > 0 || d.distracted > 0);

  // --- Process Time Allocation by Domain ---
  const timeAllocationMap = new Map<string, number>();
  sessions.forEach(session => {
    const domainName = session.skill.domain.name;
    const hours = session.durationMin / 60;
    timeAllocationMap.set(domainName, (timeAllocationMap.get(domainName) || 0) + hours);
  });
  const timeAllocationData = Array.from(timeAllocationMap.entries()).map(([name, value]) => ({
    name,
    value: Number(value.toFixed(1))
  }));

  // --- Calculate Focus-Accuracy Correlation ---
  // Simple check: does high focus (>=4) yield higher accuracy than low focus (<=2)?
  let highFocusAccSum = 0;
  let highFocusCount = 0;
  let lowFocusAccSum = 0;
  let lowFocusCount = 0;

  sessions.forEach(session => {
    if (session.focus >= 4) {
      highFocusAccSum += session.accuracy;
      highFocusCount++;
    } else if (session.focus <= 2) {
      lowFocusAccSum += session.accuracy;
      lowFocusCount++;
    }
  });

  let correlation = "N/A";
  if (highFocusCount > 0 && lowFocusCount > 0) {
    const highAvg = highFocusAccSum / highFocusCount;
    const lowAvg = lowFocusAccSum / lowFocusCount;
    const diff = highAvg - lowAvg;
    if (diff > 5) correlation = "Strong Positive";
    else if (diff > 0) correlation = "Slight Positive";
    else if (diff > -5) correlation = "Neutral";
    else correlation = "Negative";
  } else if (sessions.length > 0) {
    correlation = "Need more variance";
  }

  // --- Aggregate Metrics ---
  const avgAccuracy = sessions.length > 0 ? Math.round(totalAccuracySum / sessions.length) : 0;
  const focusRatio = totalMin > 0 ? Math.round((totalDeepWorkMin / totalMin) * 100) : 0;

  const metrics = {
    velocity: `+${tasksThisMonth}`,
    avgAccuracy: `${avgAccuracy}%`,
    focusRatio: `${focusRatio}%`,
    correlation
  };

  // --- Process SubSkills for Radar/Bar Chart ---
  const subSkillData = allSubSkills.slice(0, 10).map(sub => ({
    name: sub.name,
    score: sub.score,
    domain: sub.skill.domain.name
  }));

  return (
    <AnalyticsClient
      learningVelocityData={learningVelocityData}
      accuracyTrendData={accuracyTrendData}
      studyQualityData={studyQualityData}
      timeAllocationData={timeAllocationData}
      subSkillData={subSkillData}
      metrics={metrics}
      domainColors={domainColors}
    />
  );
}
