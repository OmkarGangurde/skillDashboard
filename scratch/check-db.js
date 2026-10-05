const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Goals:', await prisma.goal.findMany());
  console.log('Domains:', await prisma.domain.findMany());
  console.log('Skills:', await prisma.skill.findMany());
}

main().finally(() => prisma.$disconnect());
