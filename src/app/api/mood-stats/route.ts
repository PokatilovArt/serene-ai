import { NextResponse } from "next/server";
import { Mood } from "@prisma/client";
import { db } from "@/lib/db";
import { getAuthenticatedUser, unauthorizedResponse } from "@/lib/auth-guard";
import { MOOD_STATS_DAYS } from "@/lib/config";

const MOOD_SCORE: Record<Mood, number> = {
  [Mood.HAPPY]: 5,
  [Mood.CALM]: 4,
  [Mood.ANXIOUS]: 3,
  [Mood.OVERWHELMED]: 2,
  [Mood.SAD]: 1,
};

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - MOOD_STATS_DAYS);

  const entries = await db.journalEntry.findMany({
    where: {
      userId: user.id,
      createdAt: { gte: thirtyDaysAgo },
    },
    select: { mood: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });

  const stats = entries.map((e) => ({
    date: e.createdAt.toISOString().split("T")[0],
    mood: e.mood,
    score: MOOD_SCORE[e.mood],
  }));

  const avgScore =
    entries.length > 0
      ? stats.reduce((sum, e) => sum + e.score, 0) / entries.length
      : 0;

  return NextResponse.json({
    stats,
    avgScore: Math.round(avgScore * 10) / 10,
    totalEntries: entries.length,
  });
}
