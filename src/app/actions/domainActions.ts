"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function deleteDomain(domainId: string) {
  const result = await prisma.domain.delete({
    where: { id: domainId }
  });
  revalidatePath('/skills');
  revalidatePath('/dashboard');
  return result;
}
