import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { getAuthenticatedUser, unauthorizedResponse } from "@/lib/auth-guard";
import { WHISPER_MODEL } from "@/lib/config";

const openai = new OpenAI();

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  const formData = await req.formData();
  const audio = formData.get("audio");

  if (!audio || !(audio instanceof Blob)) {
    return NextResponse.json(
      { error: "Missing audio file" },
      { status: 400 }
    );
  }

  const file = new File([audio], "audio.webm", { type: audio.type });

  const transcription = await openai.audio.transcriptions.create({
    file,
    model: WHISPER_MODEL,
  });

  return NextResponse.json({ text: transcription.text });
}
