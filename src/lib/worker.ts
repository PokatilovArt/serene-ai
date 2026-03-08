import { db } from "@/lib/db";
import { containsCrisisLanguage, CRISIS_RESPONSE } from "@/lib/safety";
import { isLikelyGibberish, LOW_QUALITY_RESPONSE } from "@/lib/gibberish";
import { generateVibeCheck } from "@/lib/openai";

import { WORKER_BATCH_SIZE } from "@/lib/config";

export async function processVibeCheckBatch(batchSize = WORKER_BATCH_SIZE): Promise<number> {
  const pendingEntries = await db.journalEntry.findMany({
    where: { aiResponseStatus: "PENDING" },
    orderBy: { createdAt: "asc" },
    take: batchSize,
  });

  let processed = 0;

  for (const entry of pendingEntries) {
    try {
      await db.journalEntry.update({
        where: { id: entry.id },
        data: { aiResponseStatus: "IN_PROGRESS" },
      });

      if (isLikelyGibberish(entry.content)) {
        await db.journalEntry.update({
          where: { id: entry.id },
          data: {
            aiResponse: LOW_QUALITY_RESPONSE,
            aiResponseStatus: "SKIPPED_LOW_QUALITY",
          },
        });
        processed++;
        continue;
      }

      let aiResponse: string;

      if (containsCrisisLanguage(entry.content)) {
        aiResponse = CRISIS_RESPONSE;
      } else {
        aiResponse = await generateVibeCheck(
          entry.mood,
          entry.content,
          entry.contextTags
        );
      }

      await db.journalEntry.update({
        where: { id: entry.id },
        data: { aiResponse, aiResponseStatus: "COMPLETED" },
      });

      processed++;
    } catch (error) {
      console.error(`Worker failed for entry ${entry.id}:`, error);
      await db.journalEntry.update({
        where: { id: entry.id },
        data: { aiResponseStatus: "FAILED" },
      });
    }
  }

  return processed;
}
