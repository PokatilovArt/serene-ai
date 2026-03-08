import { NextResponse } from "next/server";
import { Mood } from "@prisma/client";
import { db } from "@/lib/db";
import { getAuthenticatedUser, unauthorizedResponse } from "@/lib/auth-guard";
import { WEEKLY_STATS_DAYS } from "@/lib/config";

const ALL_MOODS: Mood[] = [
  Mood.HAPPY,
  Mood.CALM,
  Mood.ANXIOUS,
  Mood.OVERWHELMED,
  Mood.SAD,
];

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - WEEKLY_STATS_DAYS);

  const entries = await db.journalEntry.findMany({
    where: {
      userId: user.id,
      createdAt: { gte: sevenDaysAgo },
    },
    select: { mood: true },
  });

  const counts: Record<string, number> = {};
  for (const mood of ALL_MOODS) {
    counts[mood] = 0;
  }
  for (const entry of entries) {
    counts[entry.mood]++;
  }

  const distribution = ALL_MOODS.map((mood) => ({
    mood,
    count: counts[mood],
  }));

  return NextResponse.json({ distribution, total: entries.length });
}
