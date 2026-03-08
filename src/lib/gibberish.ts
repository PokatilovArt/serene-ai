export const LOW_QUALITY_RESPONSE =
  "Thanks for writing something today.\n\n" +
  "If you'd like a more helpful reflection, try adding a little more detail " +
  "about what you're experiencing or thinking about.\n\n" +
  "Even a couple of sentences about your mood or what happened today can help.";

export function isLikelyGibberish(text: string): boolean {
  const trimmed = text.trim();

  // Rule 1: Very few words
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length < 3) return true;

  // Rule 2: Mostly non-letter characters
  const letters = trimmed.replace(/[^a-zA-Z]/g, "").length;
  if (letters / trimmed.length < 0.4) return true;

  // Rule 3: Excessive repeated characters (e.g. "aaaaaa", "!!!!!!")
  if (/(.)\1{5,}/i.test(trimmed)) return true;

  return false;
}
