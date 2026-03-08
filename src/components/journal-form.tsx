"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MOOD_OPTIONS, CONTEXT_TAG_OPTIONS, type ContextTag } from "@/lib/validations";
import { cn } from "@/lib/utils";
import { CONTENT_MIN_LENGTH } from "@/lib/config";
import { VoiceInputButton } from "@/components/voice-input-button";
import {
  Briefcase,
  Moon,
  Heart,
  Dumbbell,
  Palette,
} from "lucide-react";

const CONTEXT_TAG_ICONS: Record<ContextTag, React.ElementType> = {
  Work: Briefcase,
  Sleep: Moon,
  Relationships: Heart,
  Fitness: Dumbbell,
  Hobbies: Palette,
};

interface JournalFormProps {
  onSuccess: (entry: {
    id: string;
    content: string;
    mood: string;
    contextTags: string[];
    aiResponse: string | null;
    aiResponseStatus: string;
    createdAt: string;
  }) => void;
}

export function JournalForm({ onSuccess }: JournalFormProps) {
  const [content, setContent] = useState("");
  const [mood, setMood] = useState<string | null>(null);
  const [contextTags, setContextTags] = useState<ContextTag[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [touched, setTouched] = useState(false);

  const charCount = content.trim().length;
  const charsRemaining = CONTENT_MIN_LENGTH - charCount;
  const contentValid = charCount >= CONTENT_MIN_LENGTH;

  function toggleTag(tag: ContextTag) {
    setContextTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);

    if (!mood || !contentValid) return;

    setLoading(true);
    setError("");

    const res = await fetch("/api/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: content.trim(), mood, contextTags }),
    });

    setLoading(false);

    if (!res.ok) {
      setError("Failed to save entry. Please try again.");
      return;
    }

    const entry = await res.json();
    onSuccess(entry);
    setContent("");
    setMood(null);
    setContextTags([]);
    setTouched(false);
  }

  return (
    <Card className="border-transparent bg-white shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold tracking-tight">
          New Entry
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* ── Mood selector ── */}
          <div>
            <p className="mb-3 text-sm font-medium text-[#475569]">
              How are you feeling?
            </p>
            <div className="flex flex-wrap gap-2">
              {MOOD_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setMood(option.value)}
                  className={cn(
                    "flex flex-col items-center rounded-xl border border-[#E2E8F0] px-4 py-3 text-center transition-all duration-200 hover:border-[#C7BFFF] hover:bg-[#F5F3FF]",
                    mood === option.value &&
                      "border-[#8B7CF6] bg-[#F5F3FF] ring-1 ring-[#8B7CF6]/30"
                  )}
                >
                  <span className="text-2xl leading-none">{option.emoji}</span>
                  <span className="mt-1.5 text-xs font-medium text-[#475569]">
                    {option.label}
                  </span>
                </button>
              ))}
            </div>
            {touched && !mood && (
              <p className="mt-2 text-sm text-destructive">
                Please select how you&apos;re feeling
              </p>
            )}
          </div>

          {/* ── Context tags ── */}
          <div>
            <p className="mb-3 text-sm font-medium text-[#475569]">
              What&apos;s this about?{" "}
              <span className="font-normal text-[#94A3B8]">(optional)</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {CONTEXT_TAG_OPTIONS.map((tag) => {
                const Icon = CONTEXT_TAG_ICONS[tag];
                const active = contextTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition-all duration-200",
                      active
                        ? "border-[#8B7CF6] bg-[#F5F3FF] text-[#8B7CF6]"
                        : "border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#C7BFFF] hover:text-[#475569]"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Reflection textarea ── */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-medium text-[#475569]">
                Your reflection
              </p>
              <VoiceInputButton
                onTranscript={(text) =>
                  setContent((prev) => (prev ? prev + " " + text : text))
                }
              />
            </div>
            <Textarea
              placeholder="Take a moment to reflect... What happened today? How did it make you feel? What are you grateful for?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onBlur={() => setTouched(true)}
              rows={5}
              className="resize-none border-[#E2E8F0] bg-[#F8FAFC] placeholder:text-[#94A3B8] focus-visible:border-[#C7BFFF] focus-visible:ring-[#8B7CF6]/20"
            />
            <div className="mt-2 flex items-center justify-between">
              {touched && !contentValid ? (
                <p className="text-sm text-destructive">
                  {charsRemaining} more character{charsRemaining !== 1 ? "s" : ""} needed
                </p>
              ) : (
                <p className="text-xs text-[#94A3B8]">
                  {contentValid
                    ? `${charCount} characters`
                    : `${charsRemaining} more to go`}
                </p>
              )}
              {!contentValid && charCount > 0 && (
                <div className="h-1 w-24 overflow-hidden rounded-full bg-[#E2E8F0]">
                  <div
                    className="h-full rounded-full bg-[#8B7CF6] transition-all duration-300"
                    style={{
                      width: `${Math.min((charCount / CONTENT_MIN_LENGTH) * 100, 100)}%`,
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          {/* ── Submit ── */}
          <Button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#8B7CF6] py-5 text-base shadow-sm shadow-[#8B7CF6]/20 hover:bg-[#7A6AE5] disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save & Get Vibe Check"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
