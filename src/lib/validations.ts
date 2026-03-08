import { z } from "zod";
import { Mood } from "@prisma/client";
import { CONTENT_MIN_LENGTH, CONTENT_MAX_LENGTH } from "@/lib/config";

export const MOOD_OPTIONS = [
  { value: Mood.HAPPY, label: "Happy", emoji: "😊" },
  { value: Mood.CALM, label: "Calm", emoji: "😌" },
  { value: Mood.ANXIOUS, label: "Anxious", emoji: "😰" },
  { value: Mood.OVERWHELMED, label: "Overwhelmed", emoji: "😩" },
  { value: Mood.SAD, label: "Sad", emoji: "😢" },
] as const;

export const MOOD_VALUES = Object.values(Mood);

export const CONTEXT_TAG_OPTIONS = [
  "Work",
  "Sleep",
  "Relationships",
  "Fitness",
  "Hobbies",
] as const;

export type ContextTag = (typeof CONTEXT_TAG_OPTIONS)[number];

export const journalEntrySchema = z.object({
  content: z
    .string()
    .min(CONTENT_MIN_LENGTH, `Please write at least ${CONTENT_MIN_LENGTH} characters to reflect meaningfully`)
    .max(CONTENT_MAX_LENGTH, "Entry too long"),
  mood: z.nativeEnum(Mood),
  contextTags: z
    .array(z.enum(CONTEXT_TAG_OPTIONS))
    .default([]),
});

export type JournalEntryInput = z.infer<typeof journalEntrySchema>;
