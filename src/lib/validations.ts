import { z } from "zod";
import { Mood } from "@prisma/client";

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
    .min(50, "Please write at least 50 characters to reflect meaningfully")
    .max(5000, "Entry too long"),
  mood: z.nativeEnum(Mood),
  contextTags: z
    .array(z.enum(CONTEXT_TAG_OPTIONS))
    .default([]),
});

export type JournalEntryInput = z.infer<typeof journalEntrySchema>;
