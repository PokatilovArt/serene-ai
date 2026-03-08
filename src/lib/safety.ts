const CRISIS_PATTERNS = [
  /\bsuicid(e|al|ing)\b/i,
  /\bself[- ]?harm(ing)?\b/i,
  /\bkill\s+(my|him|her|them)?self\b/i,
  /\bend\s+(my|it\s+all|everything)\b/i,
  /\bwant\s+to\s+die\b/i,
  /\bdon'?t\s+want\s+to\s+(be\s+alive|live|exist)\b/i,
  /\bhurt\s+myself\b/i,
  /\bcutting\s+myself\b/i,
];

export const CRISIS_RESPONSE =
  "It sounds like you may be going through something really heavy right now, " +
  "and I want you to know that you don't have to face it alone. " +
  "Please consider reaching out to someone who can help:\n\n" +
  "988 Suicide & Crisis Lifeline — call or text 988 (US)\n" +
  "Crisis Text Line — text HOME to 741741\n\n" +
  "You matter, and support is available right now.";

export function containsCrisisLanguage(text: string): boolean {
  return CRISIS_PATTERNS.some((pattern) => pattern.test(text));
}
