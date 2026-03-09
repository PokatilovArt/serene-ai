import { Worker, Job } from "bullmq";
import { bullmqConnection } from "@/lib/redis";
import { db } from "@/lib/db";
import { containsCrisisLanguage, CRISIS_RESPONSE } from "@/lib/safety";
import { isLikelyGibberish, LOW_QUALITY_RESPONSE } from "@/lib/gibberish";
import { generateVibeCheck } from "@/lib/openai";

interface AiJobData {
  entryId: string;
}

async function handleAiJob(job: Job<AiJobData>) {
  const { entryId } = job.data;

  const entry = await db.journalEntry.findUnique({ where: { id: entryId } });
  if (!entry) throw new Error(`Entry ${entryId} not found`);

  // Skip if already completed
  if (entry.aiResponseStatus === "COMPLETED") return;

  await db.journalEntry.update({
    where: { id: entryId },
    data: { aiResponseStatus: "IN_PROGRESS" },
  });

  // Gibberish check
  if (isLikelyGibberish(entry.content)) {
    await db.journalEntry.update({
      where: { id: entryId },
      data: {
        aiResponse: LOW_QUALITY_RESPONSE,
        aiResponseStatus: "SKIPPED_LOW_QUALITY",
      },
    });
    return;
  }

  // Crisis check or normal generation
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
    where: { id: entryId },
    data: { aiResponse, aiResponseStatus: "COMPLETED" },
  });
}

export const aiWorker = new Worker<AiJobData>(
  "ai-generation",
  handleAiJob,
  {
    connection: bullmqConnection,
    concurrency: 5,
  }
);

aiWorker.on("failed", async (job, err) => {
  if (!job) return;
  console.error(`Job ${job.id} failed (attempt ${job.attemptsMade}):`, err.message);

  const { entryId } = job.data;
  const isFinalAttempt = job.attemptsMade >= (job.opts.attempts ?? 3);

  await db.journalEntry.update({
    where: { id: entryId },
    data: {
      aiRetryCount: { increment: 1 },
      ...(isFinalAttempt ? { aiResponseStatus: "FAILED" } : {}),
    },
  });
});

aiWorker.on("completed", (job) => {
  console.log(`Job ${job?.id} completed for entry ${job?.data.entryId}`);
});
