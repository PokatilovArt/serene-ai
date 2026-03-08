import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query"] : [],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

// Enable pgvector extension and create embedding index (fire-and-forget)
db.$executeRawUnsafe(`CREATE EXTENSION IF NOT EXISTS vector`)
  .then(() =>
    db.$executeRawUnsafe(
      `CREATE INDEX IF NOT EXISTS journal_entry_embedding_idx ON "JournalEntry" USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100)`
    )
  )
  .catch(() => {
    // Extension/index may already exist or table not yet created — safe to ignore
  });
