import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Mood } from "@prisma/client";
import { getAuthenticatedUser, unauthorizedResponse } from "@/lib/auth-guard";
import { streamVibeCheck, generateEmbedding } from "@/lib/openai";
import { findSimilarEntries } from "@/lib/embeddings";
import { CONTEXT_TAG_OPTIONS, MOOD_OPTIONS } from "@/lib/validations";
import { containsCrisisLanguage, CRISIS_RESPONSE } from "@/lib/safety";
import { isLikelyGibberish, LOW_QUALITY_RESPONSE } from "@/lib/gibberish";
import { CONTENT_MAX_LENGTH } from "@/lib/config";

const vibeCheckSchema = z.object({
  mood: z.nativeEnum(Mood),
  tags: z.array(z.enum(CONTEXT_TAG_OPTIONS)).default([]),
  note: z
    .string()
    .min(1, "Note is required")
    .max(CONTENT_MAX_LENGTH, "Note too long"),
  entryId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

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
    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      start(controller) {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ token: LOW_QUALITY_RESPONSE })}\n\n`)
        );
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ done: true, entryId: entryId ?? null, skippedLowQuality: true })}\n\n`
          )
        );
        controller.close();
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  }

  // Safety guardrail: bypass AI for crisis language
  if (containsCrisisLanguage(note)) {
    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      start(controller) {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ token: CRISIS_RESPONSE })}\n\n`)
        );
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ done: true, entryId: entryId ?? null, crisis: true })}\n\n`
          )
        );
        controller.close();
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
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

    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const token = chunk.choices[0]?.delta?.content;
            if (token) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ token })}\n\n`)
              );
            }
          }

          // Send done event with optional entryId for DB persistence
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ done: true, entryId: entryId ?? null })}\n\n`
            )
          );
          controller.close();
        } catch (err) {
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ error: "Stream interrupted" })}\n\n`
            )
          );
          controller.close();
          console.error("Vibe check stream error:", err);
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    console.error("Vibe check generation failed:", err);
    return NextResponse.json(
      { error: "Failed to generate vibe check. Please try again." },
      { status: 502 }
    );
  }
}
