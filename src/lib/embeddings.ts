import { Mood } from "@prisma/client";
import { db } from "@/lib/db";
import { generateEmbedding } from "@/lib/openai";

const VULNERABLE_MOODS: Mood[] = [Mood.SAD, Mood.ANXIOUS, Mood.OVERWHELMED];

export function shouldEmbed(content: string, mood: Mood): boolean {
  return content.length > 100 || VULNERABLE_MOODS.includes(mood);
}

export async function generateAndStoreEmbedding(
  entryId: string,
  content: string
): Promise<void> {
  const embedding = await generateEmbedding(content);
  const vector = `[${embedding.join(",")}]`;
  await db.$executeRawUnsafe(
    `UPDATE "JournalEntry" SET embedding = $1::vector WHERE id = $2`,
    vector,
    entryId
  );
}

interface SimilarEntry {
  id: string;
  content: string;
  mood: Mood;
  createdAt: Date;
}

export async function findSimilarEntries(
  userId: string,
  currentEntryId: string,
  embedding: number[],
  limit = 3
): Promise<SimilarEntry[]> {
  const vector = `[${embedding.join(",")}]`;
  return db.$queryRawUnsafe<SimilarEntry[]>(
    `SELECT id, content, mood, "createdAt"
     FROM "JournalEntry"
     WHERE "userId" = $1
       AND id != $2
       AND embedding IS NOT NULL
     ORDER BY embedding <=> $3::vector
     LIMIT $4`,
    userId,
    currentEntryId,
    vector,
    limit
  );
}
