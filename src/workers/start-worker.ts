import { aiWorker } from "./ai-worker";

console.log("AI worker started, waiting for jobs...");

process.on("SIGINT", async () => {
  console.log("Shutting down worker...");
  await aiWorker.close();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("Shutting down worker...");
  await aiWorker.close();
  process.exit(0);
});
