import OpenAI from "openai";
import { OPENAI_MODEL, OPENAI_MAX_TOKENS, OPENAI_TEMPERATURE } from "@/lib/config";

export const openai = new OpenAI({
  baseURL: process.env.OPENAI_BASE_URL,
  apiKey: process.env.OPENAI_API_KEY,
});

function buildSystemPrompt(mood: string, tags: string[]): string {
  const tagContext =
    tags.length > 0
      ? `\nContext tags they selected: ${tags.join(", ")}.`
      : "";

  return `You are a supportive emotional companion helping someone reflect on their day.
The user is feeling "${mood}".${tagContext}
Respond in 1-2 sentences with an empathetic, warm tone.
Be genuine and specific to what they shared — avoid generic platitudes.
Never give therapy advice, diagnose, or suggest medical treatment.
Never use clinical language.`;
}

export async function generateVibeCheck(
  mood: string,
  note: string,
  tags: string[] = []
): Promise<string> {
  const response = await openai.chat.completions.create({
    model: OPENAI_MODEL,
    messages: [
      { role: "system", content: buildSystemPrompt(mood, tags) },
      { role: "user", content: note },
    ],
    max_tokens: OPENAI_MAX_TOKENS,
    temperature: OPENAI_TEMPERATURE,
  });

  return response.choices[0]?.message?.content ?? "Thanks for sharing today.";
}

export function streamVibeCheck(
  mood: string,
  note: string,
  tags: string[] = []
) {
  return openai.chat.completions.create({
    model: OPENAI_MODEL,
    messages: [
      { role: "system", content: buildSystemPrompt(mood, tags) },
      { role: "user", content: note },
    ],
    max_tokens: OPENAI_MAX_TOKENS,
    temperature: OPENAI_TEMPERATURE,
    stream: true,
  });
}
