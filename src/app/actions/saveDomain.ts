"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { GeneratedDomainPlan } from "./generateDomain";

export async function saveGeneratedDomain(plan: GeneratedDomainPlan) {
  // First, find or create a default Goal
  // In a real app with auth, you'd get the userId from session
  let user = await prisma.user.findFirst();
  if (!user) {
    user = await prisma.user.create({
      data: {
        email: "demo@example.com",
        name: "Demo User",
      }
    });
  }

  // Create a specific Goal for this new domain
  const goal = await prisma.goal.create({
    data: {
      userId: user.id,
      title: `Master ${plan.domainName}`,
      description: `Complete mastery and portfolio development for ${plan.domainName}`,
    }
  });

  // Create Domain
  const domain = await prisma.domain.create({
    data: {
      goalId: goal.id,
      name: plan.domainName,
      description: plan.domainDescription,
    }
  });

  // Create Skills and SubSkills
  // Since we ordered them from beginner to advanced, we'll store their implicit order by assigning level/importance
  let order = 1;
  for (const skill of plan.skills) {
    const createdSkill = await prisma.skill.create({
      data: {
        domainId: domain.id,
        name: skill.name,
        importance: skill.importance, // Or calculate based on order
        score: 0,
        level: order++,
      }
    });

    for (const sub of skill.subSkills) {
      await prisma.subSkill.create({
        data: {
          skillId: createdSkill.id,
          name: sub,
        }
      });
    }
  }

  revalidatePath('/skills');
  revalidatePath('/dashboard');
  revalidatePath('/goals');
  revalidatePath('/reviews');

  return domain;
}
