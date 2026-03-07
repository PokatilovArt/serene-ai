import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Mood } from "@prisma/client";
import { getAuthenticatedUser, unauthorizedResponse } from "@/lib/auth-guard";
import { generateVibeCheck } from "@/lib/openai";
import { CONTEXT_TAG_OPTIONS, MOOD_OPTIONS } from "@/lib/validations";

const vibeCheckSchema = z.object({
  mood: z.nativeEnum(Mood),
  tags: z.array(z.enum(CONTEXT_TAG_OPTIONS)).default([]),
  note: z
    .string()
    .min(1, "Note is required")
    .max(5000, "Note too long"),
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

  const { mood, tags, note } = parsed.data;
  const moodLabel =
    MOOD_OPTIONS.find((m) => m.value === mood)?.label.toLowerCase() ?? "calm";

  try {
    const vibeCheck = await generateVibeCheck(moodLabel, note, tags);
    return NextResponse.json({ vibeCheck });
  } catch (err) {
    console.error("Vibe check generation failed:", err);
    return NextResponse.json(
      { error: "Failed to generate vibe check. Please try again." },
      { status: 502 }
    );
  }
}
