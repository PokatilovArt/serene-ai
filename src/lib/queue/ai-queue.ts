import { Queue } from "bullmq";
import { bullmqConnection } from "@/lib/redis";
import { QUEUE_JOB_ATTEMPTS, QUEUE_BACKOFF_DELAY_MS } from "@/lib/config";

export const aiQueue = new Queue("ai-generation", { connection: bullmqConnection });

export async function enqueueAiJob(entryId: string) {
  await aiQueue.add(
    "generate-ai-response",
    { entryId },
    {
      attempts: QUEUE_JOB_ATTEMPTS,
      backoff: { type: "exponential", delay: QUEUE_BACKOFF_DELAY_MS },
    }
  );
}
