/** Centralized app configuration — reads from env with sensible defaults. */

function envInt(key: string, fallback: number): number {
  const v = process.env[key];
  return v ? parseInt(v, 10) : fallback;
}

function envFloat(key: string, fallback: number): number {
  const v = process.env[key];
  return v ? parseFloat(v) : fallback;
}

function envStr(key: string, fallback: string): string {
  return process.env[key] ?? fallback;
}

// ── Journal entries ──
export const CONTENT_MIN_LENGTH = envInt("CONTENT_MIN_LENGTH", 50);
export const CONTENT_MAX_LENGTH = envInt("CONTENT_MAX_LENGTH", 5000);
export const NOTE_PREVIEW_LENGTH = envInt("NOTE_PREVIEW_LENGTH", 140);

// ── Auth ──
export const PASSWORD_MIN_LENGTH = envInt("PASSWORD_MIN_LENGTH", 8);
export const NAME_MAX_LENGTH = envInt("NAME_MAX_LENGTH", 100);
export const BCRYPT_SALT_ROUNDS = envInt("BCRYPT_SALT_ROUNDS", 12);

// ── OpenAI ──
export const OPENAI_MODEL = envStr("OPENAI_MODEL", "gpt-4o-mini");
export const OPENAI_MAX_TOKENS = envInt("OPENAI_MAX_TOKENS", 120);
export const OPENAI_TEMPERATURE = envFloat("OPENAI_TEMPERATURE", 0.7);

// ── Pagination ──
export const ENTRIES_DEFAULT_LIMIT = envInt("ENTRIES_DEFAULT_LIMIT", 20);
export const ENTRIES_MAX_LIMIT = envInt("ENTRIES_MAX_LIMIT", 50);

// ── Analytics ──
export const MOOD_STATS_DAYS = envInt("MOOD_STATS_DAYS", 30);
export const WEEKLY_STATS_DAYS = envInt("WEEKLY_STATS_DAYS", 7);

// ── Gibberish detection ──
export const GIBBERISH_MIN_WORDS = envInt("GIBBERISH_MIN_WORDS", 3);
export const GIBBERISH_MIN_LETTER_RATIO = envFloat("GIBBERISH_MIN_LETTER_RATIO", 0.4);
export const GIBBERISH_MAX_REPEAT = envInt("GIBBERISH_MAX_REPEAT", 5);

// ── Whisper ──
export const WHISPER_MODEL = envStr("WHISPER_MODEL", "whisper-1");

// ── Redis ──
export const REDIS_URL = envStr("REDIS_URL", "redis://localhost:6379");

// ── Streaming concurrency ──
export const MAX_ACTIVE_STREAMS = envInt("MAX_ACTIVE_STREAMS", 5);

// ── Rate limiting ──
export const RATE_LIMIT_ENTRIES_PER_HOUR = envInt("RATE_LIMIT_ENTRIES_PER_HOUR", 20);
export const RATE_LIMIT_VIBECHECK_PER_HOUR = envInt("RATE_LIMIT_VIBECHECK_PER_HOUR", 30);
export const RATE_LIMIT_REGISTER_PER_HOUR = envInt("RATE_LIMIT_REGISTER_PER_HOUR", 5);
export const RATE_LIMIT_WINDOW_SECONDS = envInt("RATE_LIMIT_WINDOW_SECONDS", 3600);

// ── Stream timeout ──
export const STREAM_TIMEOUT_MS = envInt("STREAM_TIMEOUT_MS", 300_000); // 5 minutes

// ── AI response limits ──
export const AI_RESPONSE_MAX_LENGTH = envInt("AI_RESPONSE_MAX_LENGTH", 2000);

// ── Worker / Queue ──
export const WORKER_CONCURRENCY = envInt("WORKER_CONCURRENCY", 5);
export const QUEUE_JOB_ATTEMPTS = envInt("QUEUE_JOB_ATTEMPTS", 3);
export const QUEUE_BACKOFF_DELAY_MS = envInt("QUEUE_BACKOFF_DELAY_MS", 3000);

// ── Entry lock ──
export const ENTRY_LOCK_TTL_SECONDS = envInt("ENTRY_LOCK_TTL_SECONDS", 60);
