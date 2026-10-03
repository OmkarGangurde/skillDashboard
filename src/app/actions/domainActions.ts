"use server";

import prisma from "@/lib/prisma";

export async function deleteDomain(domainId: string) {
  // Prisma relation is set to onDelete: Cascade in schema, so deleting the domain will delete associated skills and projects.
  return await prisma.domain.delete({
    where: { id: domainId }
  });
}
