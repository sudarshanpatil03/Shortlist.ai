import { PrismaClient } from "@prisma/client";
import { SEED_MCQS, SEED_CODING_PROBLEMS } from "../lib/presets";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding PrepForge AI production database...");

  // 1. Seed Curated MCQs (idempotent refresh of curated catalog)
  await prisma.mcqQuestion.deleteMany({});
  await prisma.mcqQuestion.createMany({
    data: SEED_MCQS.map((q) => ({
      category: q.category,
      difficulty: q.difficulty,
      question: q.question,
      codeSnippet: q.codeSnippet ?? null,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    })),
  });
  console.log(`Seeded ${SEED_MCQS.length} MCQ questions.`);

  // 2. Upsert Coding Problems
  for (const p of SEED_CODING_PROBLEMS) {
    await prisma.codingProblem.upsert({
      where: { slug: p.slug },
      update: {
        title: p.title,
        difficulty: p.difficulty,
        tags: p.tags,
        description: p.description,
        constraints: p.constraints,
        hints: p.hints,
        starterCodeJson: p.starterCodeJson,
        testCasesJson: p.testCasesJson,
      },
      create: {
        slug: p.slug,
        title: p.title,
        difficulty: p.difficulty,
        tags: p.tags,
        description: p.description,
        constraints: p.constraints,
        hints: p.hints,
        starterCodeJson: p.starterCodeJson,
        testCasesJson: p.testCasesJson,
      },
    });
  }
  console.log(`Seeded ${SEED_CODING_PROBLEMS.length} coding problems.`);

  console.log("Production seed complete.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
