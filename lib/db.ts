import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

/**
 * Helper to execute a Prisma query safely and return null if PostgreSQL
 * is unavailable (e.g. in stateless demo previews without DATABASE_URL).
 */
export async function tryDb<T>(fn: () => Promise<T>): Promise<T | null> {
  if (!process.env.DATABASE_URL) {
    return null;
  }
  try {
    return await fn();
  } catch (error) {
    console.warn("[DB Fallback]", (error as Error).message);
    return null;
  }
}
