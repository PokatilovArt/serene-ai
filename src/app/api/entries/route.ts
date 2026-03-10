import { NextRequest, NextResponse } from "next/server";
import { AiResponseStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { getAuthenticatedUser, unauthorizedResponse } from "@/lib/auth-guard";
import { journalEntrySchema } from "@/lib/validations";
import { shouldEmbed, generateAndStoreEmbedding } from "@/lib/embeddings";
import { isLikelyGibberish, LOW_QUALITY_RESPONSE } from "@/lib/gibberish";
import { ENTRIES_DEFAULT_LIMIT, ENTRIES_MAX_LIMIT, RATE_LIMIT_ENTRIES_PER_HOUR, RATE_LIMIT_WINDOW_SECONDS } from "@/lib/config";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { z } from "zod";

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  const { searchParams } = req.nextUrl;
  const limit = Math.min(Number(searchParams.get("limit") ?? ENTRIES_DEFAULT_LIMIT), ENTRIES_MAX_LIMIT);
  const cursor = z.string().cuid().optional().parse(searchParams.get("cursor") ?? undefined);

  const entries = await db.journalEntry.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  });

  const hasMore = entries.length > limit;
  if (hasMore) entries.pop();

  return NextResponse.json({
    entries,
    nextCursor: hasMore ? entries[entries.length - 1]?.id : null,
  });
}

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  const { allowed, resetInSeconds } = await checkRateLimit(user.id, {
    prefix: "rl:entries",
    limit: RATE_LIMIT_ENTRIES_PER_HOUR,
    windowSeconds: RATE_LIMIT_WINDOW_SECONDS,
  });
  if (!allowed) return rateLimitResponse(resetInSeconds);

  const body = await req.json();
  const parsed = journalEntrySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { content, mood, contextTags } = parsed.data;

  const gibberish = isLikelyGibberish(content);

  // Save entry immediately. If gibberish, skip AI and store guidance response.
  const entry = await db.journalEntry.create({
    data: {
      userId: user.id,
      content,
      mood,
      contextTags,
      aiResponseStatus: gibberish
        ? AiResponseStatus.SKIPPED_LOW_QUALITY
        : AiResponseStatus.PENDING,
      ...(gibberish ? { aiResponse: LOW_QUALITY_RESPONSE } : {}),
    },
  });

  // Fire-and-forget: generate embedding for qualifying entries
  if (shouldEmbed(content, mood)) {
    generateAndStoreEmbedding(entry.id, content).catch((err) =>
      console.error("Embedding generation failed:", err)
    );
  }

  return NextResponse.json(entry, { status: 201 });
}
