import OpenAI from "openai";

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function generateVibeCheck(
  mood: string,
  content: string
): Promise<string> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are Serene, a warm and supportive mental wellness companion.
The user just wrote a journal entry with a mood of "${mood}".
Respond with a brief, empathetic "vibe check" (2-3 sentences max).
Be genuine, not generic. Acknowledge their feelings without being preachy.
Never diagnose or give medical advice.`,
      },
      {
        role: "user",
        content,
      },
    ],
    max_tokens: 200,
    temperature: 0.7,
  });

  return response.choices[0]?.message?.content ?? "Thanks for sharing today.";
}
