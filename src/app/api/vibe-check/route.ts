import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Mood } from "@prisma/client";
import { getAuthenticatedUser, unauthorizedResponse } from "@/lib/auth-guard";
import { streamVibeCheck, generateEmbedding } from "@/lib/openai";
import { findSimilarEntries } from "@/lib/embeddings";
import { CONTEXT_TAG_OPTIONS, MOOD_OPTIONS } from "@/lib/validations";
import { containsCrisisLanguage, CRISIS_RESPONSE } from "@/lib/safety";
import { isLikelyGibberish, LOW_QUALITY_RESPONSE } from "@/lib/gibberish";
import { CONTENT_MAX_LENGTH, MAX_ACTIVE_STREAMS, RATE_LIMIT_VIBECHECK_PER_HOUR, RATE_LIMIT_WINDOW_SECONDS, STREAM_TIMEOUT_MS } from "@/lib/config";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { db } from "@/lib/db";
import { enqueueAiJob } from "@/lib/queue/ai-queue";
import { acquireStreamSlot, releaseStreamSlot, acquireEntryLock, releaseEntryLock } from "@/lib/redis";

const vibeCheckSchema = z.object({
  mood: z.nativeEnum(Mood),
  tags: z.array(z.enum(CONTEXT_TAG_OPTIONS)).default([]),
  note: z
    .string()
    .min(1, "Note is required")
    .max(CONTENT_MAX_LENGTH, "Note too long"),
  entryId: z.string().optional(),
});

function sseHeaders() {
  return {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  };
}

function sseEvent(data: Record<string, unknown>): string {
  return `data: ${JSON.stringify(data)}\n\n`;
}

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  const { allowed, resetInSeconds } = await checkRateLimit(user.id, {
    prefix: "rl:vibecheck",
    limit: RATE_LIMIT_VIBECHECK_PER_HOUR,
    windowSeconds: RATE_LIMIT_WINDOW_SECONDS,
  });
  if (!allowed) return rateLimitResponse(resetInSeconds);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const parsed = vibeCheckSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { mood, tags, note, entryId } = parsed.data;
  const moodLabel =
    MOOD_OPTIONS.find((m) => m.value === mood)?.label.toLowerCase() ?? "calm";

  // Gibberish guardrail: skip AI for low-quality input
  if (isLikelyGibberish(note)) {
    // Persist to DB if we have an entryId
    if (entryId) {
      await db.journalEntry.update({
        where: { id: entryId, userId: user.id },
        data: {
          aiResponse: LOW_QUALITY_RESPONSE,
          aiResponseStatus: "SKIPPED_LOW_QUALITY",
        },
      }).catch(console.error);
    }

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode(sseEvent({ token: LOW_QUALITY_RESPONSE })));
        controller.enqueue(encoder.encode(sseEvent({ done: true, entryId: entryId ?? null, skippedLowQuality: true })));
        controller.close();
      },
    });

    return new Response(readable, { headers: sseHeaders() });
  }

  // Safety guardrail: bypass AI for crisis language
  if (containsCrisisLanguage(note)) {
    if (entryId) {
      await db.journalEntry.update({
        where: { id: entryId, userId: user.id },
        data: {
          aiResponse: CRISIS_RESPONSE,
          aiResponseStatus: "COMPLETED",
        },
      }).catch(console.error);
    }

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode(sseEvent({ token: CRISIS_RESPONSE })));
        controller.enqueue(encoder.encode(sseEvent({ done: true, entryId: entryId ?? null, crisis: true })));
        controller.close();
      },
    });

    return new Response(readable, { headers: sseHeaders() });
  }

  // Check stream concurrency limit
  const slotAcquired = await acquireStreamSlot(MAX_ACTIVE_STREAMS).catch(() => false);

  if (!slotAcquired) {
    // At capacity — fall back to Redis queue, respond via SSE so client handles it seamlessly
    if (entryId) {
      try {
        await enqueueAiJob(entryId);
        await db.journalEntry.update({
          where: { id: entryId, userId: user.id },
          data: { aiResponseStatus: "PENDING" },
        });
      } catch (queueErr) {
        console.error("Failed to enqueue AI job:", queueErr);
      }
    }

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode(sseEvent({ queued: true, entryId: entryId ?? null })));
        controller.close();
      },
    });
    return new Response(readable, { headers: sseHeaders() });
  }

  // Acquire per-entry lock to prevent duplicate generation
  if (entryId) {
    const locked = await acquireEntryLock(entryId).catch(() => false);
    if (!locked) {
      await releaseStreamSlot();
      // Another process is already generating — tell client to poll
      const encoder = new TextEncoder();
      const readable = new ReadableStream({
        start(controller) {
          controller.enqueue(encoder.encode(sseEvent({ queued: true, entryId })));
          controller.close();
        },
      });
      return new Response(readable, { headers: sseHeaders() });
    }
  }

  // Best-effort: retrieve similar past entries for context
  let pastContext: string | undefined;
  try {
    if (entryId) {
      const embedding = await generateEmbedding(note);
      const similar = await findSimilarEntries(user.id, entryId, embedding);
      if (similar.length > 0) {
        pastContext = similar
          .map(
            (e) =>
              `[${e.mood}, ${new Date(e.createdAt).toLocaleDateString()}]: ${e.content.slice(0, 200)}`
          )
          .join("\n");
      }
    }
  } catch (err) {
    console.error("Context retrieval failed (proceeding without):", err);
  }

  try {
    const stream = await streamVibeCheck(moodLabel, note, tags, pastContext);
    const encoder = new TextEncoder();
    let fullText = "";

    const readable = new ReadableStream({
      async start(controller) {
        const timeout = setTimeout(async () => {
          await releaseStreamSlot();
          if (entryId) await releaseEntryLock(entryId);
          if (entryId) {
            try {
              await enqueueAiJob(entryId);
              await db.journalEntry.update({
                where: { id: entryId, userId: user.id },
                data: { aiResponseStatus: "PENDING" },
              });
              controller.enqueue(encoder.encode(sseEvent({ error: "Stream timed out", queued: true })));
            } catch {
              controller.enqueue(encoder.encode(sseEvent({ error: "Stream timed out" })));
            }
          } else {
            controller.enqueue(encoder.encode(sseEvent({ error: "Stream timed out" })));
          }
          controller.close();
        }, STREAM_TIMEOUT_MS);

        try {
          for await (const chunk of stream) {
            const token = chunk.choices[0]?.delta?.content;
            if (token) {
              fullText += token;
              controller.enqueue(encoder.encode(sseEvent({ token })));
            }
          }
          clearTimeout(timeout);

          await releaseStreamSlot();
          if (entryId) await releaseEntryLock(entryId);

          // Persist to DB server-side
          if (entryId && fullText) {
            await db.journalEntry.update({
              where: { id: entryId, userId: user.id },
              data: {
                aiResponse: fullText,
                aiResponseStatus: "COMPLETED",
              },
            });
          }

          controller.enqueue(encoder.encode(sseEvent({ done: true, entryId: entryId ?? null })));
          controller.close();
        } catch (err) {
          clearTimeout(timeout);
          await releaseStreamSlot();
          if (entryId) await releaseEntryLock(entryId);
          console.error("Vibe check stream error:", err);

          // Enqueue for Redis worker fallback
          if (entryId) {
            try {
              await enqueueAiJob(entryId);
              await db.journalEntry.update({
                where: { id: entryId, userId: user.id },
                data: { aiResponseStatus: "PENDING" },
              });
              controller.enqueue(encoder.encode(sseEvent({ error: "Stream interrupted", queued: true })));
            } catch (queueErr) {
              console.error("Failed to enqueue AI job:", queueErr);
              controller.enqueue(encoder.encode(sseEvent({ error: "Stream interrupted" })));
            }
          } else {
            controller.enqueue(encoder.encode(sseEvent({ error: "Stream interrupted" })));
          }
          controller.close();
        }
      },
    });

    return new Response(readable, { headers: sseHeaders() });
  } catch (err) {
    await releaseStreamSlot();
    if (entryId) await releaseEntryLock(entryId);
    console.error("Vibe check generation failed:", err);

    // Enqueue for Redis worker fallback
    if (entryId) {
      try {
        await enqueueAiJob(entryId);
        await db.journalEntry.update({
          where: { id: entryId, userId: user.id },
          data: { aiResponseStatus: "PENDING" },
        });
        return NextResponse.json({ error: "AI temporarily unavailable", queued: true }, { status: 503 });
      } catch (queueErr) {
        console.error("Failed to enqueue AI job:", queueErr);
      }
    }

    return NextResponse.json(
      { error: "Failed to generate vibe check. Please try again." },
      { status: 502 }
    );
  }
}
