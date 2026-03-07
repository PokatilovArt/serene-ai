import { NextRequest, NextResponse } from "next/server";
import { AiResponseStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { getAuthenticatedUser, unauthorizedResponse } from "@/lib/auth-guard";
import { journalEntrySchema, MOOD_OPTIONS } from "@/lib/validations";
import { generateVibeCheck } from "@/lib/openai";

const MAX_AI_RETRIES = 3;

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  const { searchParams } = req.nextUrl;
  const limit = Math.min(Number(searchParams.get("limit") ?? 20), 50);
  const cursor = searchParams.get("cursor") ?? undefined;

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

  const body = await req.json();
  const parsed = journalEntrySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { content, mood, contextTags } = parsed.data;
  const moodLabel =
    MOOD_OPTIONS.find((m) => m.value === mood)?.label.toLowerCase() ?? "calm";

  // Create entry with PENDING AI status
  let entry = await db.journalEntry.create({
    data: {
      userId: user.id,
      content,
      mood,
      contextTags,
      aiResponseStatus: AiResponseStatus.PENDING,
    },
  });

  // Attempt AI response generation
  entry = await db.journalEntry.update({
    where: { id: entry.id },
    data: { aiResponseStatus: AiResponseStatus.IN_PROGRESS },
  });

  try {
    const aiResponse = await generateVibeCheck(moodLabel, content, contextTags);
    entry = await db.journalEntry.update({
      where: { id: entry.id },
      data: {
        aiResponse,
        aiResponseStatus: AiResponseStatus.COMPLETED,
        aiRetryCount: 1,
      },
    });
  } catch {
    entry = await db.journalEntry.update({
      where: { id: entry.id },
      data: {
        aiResponseStatus: AiResponseStatus.FAILED,
        aiRetryCount: 1,
      },
    });
  }

  return NextResponse.json(entry, { status: 201 });
}
