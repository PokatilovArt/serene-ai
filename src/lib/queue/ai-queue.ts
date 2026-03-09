import { Queue } from "bullmq";
import { bullmqConnection } from "@/lib/redis";

export const aiQueue = new Queue("ai-generation", { connection: bullmqConnection });

export async function enqueueAiJob(entryId: string) {
  await aiQueue.add(
    "generate-ai-response",
    { entryId },
    {
      attempts: 3,
      backoff: { type: "exponential", delay: 3000 },
    }
  );
}
