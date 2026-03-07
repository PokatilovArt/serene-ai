import OpenAI from "openai";

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function generateVibeCheck(
  mood: string,
  note: string,
  tags: string[] = []
): Promise<string> {
  const tagContext =
    tags.length > 0
      ? `\nContext tags they selected: ${tags.join(", ")}.`
      : "";

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are a supportive emotional companion helping someone reflect on their day.
The user is feeling "${mood}".${tagContext}
Respond in 1-2 sentences with an empathetic, warm tone.
Be genuine and specific to what they shared — avoid generic platitudes.
Never give therapy advice, diagnose, or suggest medical treatment.
Never use clinical language.`,
      },
      {
        role: "user",
        content: note,
      },
    ],
    max_tokens: 120,
    temperature: 0.7,
  });

  return response.choices[0]?.message?.content ?? "Thanks for sharing today.";
}
