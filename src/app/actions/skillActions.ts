"use server";

import prisma from "@/lib/prisma";

// --- SKILLS ---

export async function createSkill(domainId: string, name: string) {
  // get highest level to append at the end
  const lastSkill = await prisma.skill.findFirst({
    where: { domainId },
    orderBy: { level: 'desc' }
  });
  const level = lastSkill ? lastSkill.level + 1 : 1;

  return await prisma.skill.create({
    data: { domainId, name, level, score: 0 }
  });
}

export async function updateSkillName(skillId: string, name: string) {
  return await prisma.skill.update({
    where: { id: skillId },
    data: { name }
  });
}

export async function deleteSkill(skillId: string) {
  return await prisma.skill.delete({
    where: { id: skillId }
  });
}

// --- SUB-SKILLS ---

export async function createSubSkill(skillId: string, name: string) {
  return await prisma.subSkill.create({
    data: { skillId, name, score: 0 }
  });
}

export async function updateSubSkillName(subSkillId: string, name: string) {
  return await prisma.subSkill.update({
    where: { id: subSkillId },
    data: { name }
  });
}

export async function deleteSubSkill(subSkillId: string) {
  return await prisma.subSkill.delete({
    where: { id: subSkillId }
  });
}
