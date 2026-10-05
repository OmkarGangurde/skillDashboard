"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// --- SKILLS ---

export async function createSkill(domainId: string, name: string) {
  const lastSkill = await prisma.skill.findFirst({
    where: { domainId },
    orderBy: { level: 'desc' }
  });
  const level = lastSkill ? lastSkill.level + 1 : 1;

  const result = await prisma.skill.create({
    data: { domainId, name, level, score: 0 }
  });
  revalidatePath('/skills');
  return result;
}

export async function updateSkillName(skillId: string, name: string) {
  const result = await prisma.skill.update({
    where: { id: skillId },
    data: { name }
  });
  revalidatePath('/skills');
  return result;
}

export async function deleteSkill(skillId: string) {
  const result = await prisma.skill.delete({
    where: { id: skillId }
  });
  revalidatePath('/skills');
  return result;
}

// --- SUB-SKILLS ---

export async function createSubSkill(skillId: string, name: string) {
  const result = await prisma.subSkill.create({
    data: { skillId, name, score: 0 }
  });
  revalidatePath('/skills');
  return result;
}

export async function updateSubSkillName(subSkillId: string, name: string) {
  const result = await prisma.subSkill.update({
    where: { id: subSkillId },
    data: { name }
  });
  revalidatePath('/skills');
  return result;
}

export async function deleteSubSkill(subSkillId: string) {
  const result = await prisma.subSkill.delete({
    where: { id: subSkillId }
  });
  revalidatePath('/skills');
  return result;
}
