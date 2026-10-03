"use server";

import prisma from "@/lib/prisma";

export async function updateProjectNotes(projectId: string, notes: string) {
  return await prisma.project.update({
    where: { id: projectId },
    data: { notes }
  });
}

export async function updateProjectDetails(projectId: string, title: string, description: string) {
  return await prisma.project.update({
    where: { id: projectId },
    data: { title, description }
  });
}

export async function deleteProject(projectId: string) {
  return await prisma.project.delete({
    where: { id: projectId }
  });
}
