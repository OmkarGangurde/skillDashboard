import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding dummy data into database (including Analytics history)...");

  let user = await prisma.user.findFirst();
  if (!user) {
    user = await prisma.user.create({
      data: { email: "demo@example.com", name: "Demo User" }
    });
  }

  const goal = await prisma.goal.create({
    data: {
      userId: user.id,
      title: "Master Machine Learning & AI Engineering",
      description: "Build robust AI products and understand underlying architectures.",
    }
  });

  const domain = await prisma.domain.create({
    data: {
      goalId: goal.id,
      name: "AI Engineering Core",
      description: "Focus on LLMs, Neural Networks, and Data Pipelines.",
    }
  });

  const skillsData = [
    { name: "Data Preprocessing", score: 95, level: 1, lastPracticed: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
    { name: "Neural Networks Fundamentals", score: 82, level: 2, lastPracticed: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) },
    { name: "Transformer Architectures", score: 65, level: 3, lastPracticed: new Date(Date.now() - 5 * 60 * 60 * 1000) },
    { name: "RLHF & Fine-Tuning", score: 10, level: 4, lastPracticed: null },
    { name: "Vector Databases", score: 0, level: 5, lastPracticed: null },
  ];

  const createdSkills = [];
  for (const sd of skillsData) {
    const skill = await prisma.skill.create({
      data: {
        domainId: domain.id,
        name: sd.name,
        score: sd.score,
        level: sd.level,
        lastPracticed: sd.lastPracticed,
      }
    });
    createdSkills.push(skill);

    await prisma.subSkill.createMany({
      data: [
        { skillId: skill.id, name: `${sd.name} - Concepts`, score: Math.min(100, sd.score + 10) },
        { skillId: skill.id, name: `${sd.name} - Implementation`, score: Math.max(0, sd.score - 10) },
      ]
    });
  }

  const project = await prisma.project.create({
    data: {
      domainId: domain.id,
      title: "Build a Custom RAG Application",
      description: "Develop a Retrieval-Augmented Generation app using LangChain and Pinecone.",
      status: 40,
    }
  });

  // Create Tasks spanning the last 5 months to populate Learning Velocity
  const taskTypes = ["deliberate_practice", "learning", "review"];
  
  for (let monthOffset = 0; monthOffset < 5; monthOffset++) {
    const tasksInMonth = Math.floor(Math.random() * 15) + 10; // 10 to 25 tasks per month
    
    for (let j = 0; j < tasksInMonth; j++) {
      const skill = createdSkills[Math.floor(Math.random() * createdSkills.length)];
      
      const taskDate = new Date();
      taskDate.setMonth(taskDate.getMonth() - monthOffset);
      taskDate.setDate(Math.floor(Math.random() * 28) + 1);
      
      await prisma.task.create({
        data: {
          skillId: skill.id,
          title: `${taskTypes[Math.floor(Math.random() * taskTypes.length)]}: ${skill.name} (Historical)`,
          type: taskTypes[Math.floor(Math.random() * taskTypes.length)],
          difficulty: Math.floor(Math.random() * 3) + 2,
          estimatedMinutes: [15, 30, 45, 60][Math.floor(Math.random() * 4)],
          completed: true,
          date: taskDate,
          updatedAt: taskDate, // Manually set updatedAt for Analytics velocity!
        }
      });
    }
  }

  // Create Practice Sessions spanning the last 5 weeks for Accuracy and Focus
  for (let daysAgo = 0; daysAgo < 35; daysAgo += 2) {
    const sessionDate = new Date();
    sessionDate.setDate(sessionDate.getDate() - daysAgo);

    const skill = createdSkills[Math.floor(Math.random() * 3)]; // Focus on first 3 skills
    
    // Simulate learning curve (accuracy improves over time)
    const accuracyBase = 100 - (daysAgo * 1.5); 
    let accuracy = Math.min(100, Math.max(30, accuracyBase + (Math.random() * 20 - 10)));
    
    // Some distracted sessions, mostly deep work
    const focus = Math.random() > 0.3 ? 5 : 2; 
    
    // If distracted, accuracy drops
    if (focus <= 2) accuracy -= 15;

    await prisma.practiceSession.create({
      data: {
        skillId: skill.id,
        durationMin: [30, 45, 60, 90][Math.floor(Math.random() * 4)],
        difficulty: Math.floor(Math.random() * 3) + 2,
        accuracy: Math.max(0, accuracy),
        focus: focus,
        confidence: Math.random(),
        updatedAt: sessionDate, // Important for charting
      }
    });
  }

  console.log("Successfully seeded rich analytics dummy data!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
