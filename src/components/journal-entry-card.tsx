"use client";

import { Trash2, Pencil, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MOOD_OPTIONS } from "@/lib/validations";
import { cn } from "@/lib/utils";
import { NOTE_PREVIEW_LENGTH } from "@/lib/config";

export interface JournalEntry {
  id: string;
  content: string;
  mood: string;
  contextTags: string[];
  aiResponse: string | null;
  aiResponseStatus: string;
  createdAt: string;
}

const MOOD_COLORS: Record<string, { bg: string; border: string; text: string; icon: string }> = {
  HAPPY:       { bg: "bg-amber-50",  border: "border-amber-200",  text: "text-amber-700",  icon: "bg-amber-100 text-amber-600" },
  CALM:        { bg: "bg-sky-50",    border: "border-sky-200",    text: "text-sky-700",    icon: "bg-sky-100 text-sky-600" },
  ANXIOUS:     { bg: "bg-orange-50", border: "border-orange-200", text: "text-orange-700", icon: "bg-orange-100 text-orange-600" },
  OVERWHELMED: { bg: "bg-rose-50",   border: "border-rose-200",   text: "text-rose-700",   icon: "bg-rose-100 text-rose-600" },
  SAD:         { bg: "bg-indigo-50", border: "border-indigo-200", text: "text-indigo-700", icon: "bg-indigo-100 text-indigo-600" },
};

const FALLBACK_MOOD_COLOR = { bg: "bg-gray-50", border: "border-gray-200", text: "text-gray-700", icon: "bg-gray-100 text-gray-600" };


interface Props {
  entry: JournalEntry;
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
  isStreaming?: boolean;
  streamingText?: string;
  isQueued?: boolean;
}

export function JournalEntryCard({ entry, onDelete, onEdit, isStreaming, streamingText, isQueued }: Props) {
  const moodOption = MOOD_OPTIONS.find((m) => m.value === entry.mood);
  const colors = MOOD_COLORS[entry.mood] ?? FALLBACK_MOOD_COLOR;

  const time = new Date(entry.createdAt).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

  const preview =
    entry.content.length > NOTE_PREVIEW_LENGTH
      ? entry.content.slice(0, NOTE_PREVIEW_LENGTH).trimEnd() + "..."
      : entry.content;

  // Determine vibe check display: streaming overrides persisted state
  const showStreamingVibeCheck = isStreaming || (!!streamingText && entry.aiResponseStatus !== "COMPLETED");
  const showPersistedVibeCheck =
    !showStreamingVibeCheck &&
    entry.aiResponseStatus === "COMPLETED" &&
    entry.aiResponse;

  return (
    <Card
      className={cn(
        "group border transition-all duration-200 hover:shadow-md",
        colors.border
      )}
    >
      <CardContent className="p-5">
        {/* ── header row ── */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg",
                colors.icon
              )}
            >
              {moodOption?.emoji}
            </div>
            <div>
              <span className={cn("text-sm font-semibold", colors.text)}>
                {moodOption?.label}
              </span>
              <span className="ml-2 text-xs text-[#94A3B8]">{time}</span>
            </div>
          </div>

          <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-[#94A3B8] hover:text-[#475569]"
              onClick={() => onEdit(entry.id)}
              aria-label="Edit entry"
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-[#94A3B8] hover:text-destructive"
              onClick={() => onDelete(entry.id)}
              aria-label="Delete entry"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* ── context tags ── */}
        {entry.contextTags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {entry.contextTags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[#F5F3FF] px-2.5 py-0.5 text-xs font-medium text-[#8B7CF6]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* ── note preview ── */}
        <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#334155]">
          {preview}
        </p>

        {/* ── AI vibe check: streaming ── */}
        {showStreamingVibeCheck && (
          <div className="mt-4 flex gap-2.5 rounded-xl bg-[#F5F3FF] p-3.5">
            <Sparkles className={cn(
              "mt-0.5 h-4 w-4 shrink-0 text-[#8B7CF6]",
              isStreaming && "animate-pulse"
            )} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#8B7CF6]">
                Vibe Check
              </p>
              <p className="mt-0.5 text-sm leading-relaxed text-[#475569]">
                {streamingText}
                {isStreaming && (
                  <span className="ml-0.5 inline-block h-3.5 w-0.5 animate-pulse bg-[#8B7CF6]" />
                )}
              </p>
            </div>
          </div>
        )}

        {/* ── AI vibe check: completed ── */}
        {showPersistedVibeCheck && (
          <div className="mt-4 flex gap-2.5 rounded-xl bg-[#F5F3FF] p-3.5">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#8B7CF6]" />
            <div>
              <p className="text-xs font-semibold text-[#8B7CF6]">
                Vibe Check
              </p>
              <p className="mt-0.5 text-sm leading-relaxed text-[#475569]">
                {entry.aiResponse}
              </p>
            </div>
          </div>
        )}

        {/* ── AI vibe check: queued / pending / in progress ── */}
        {!showStreamingVibeCheck &&
          !showPersistedVibeCheck &&
          (isQueued ||
            entry.aiResponseStatus === "PENDING" ||
            entry.aiResponseStatus === "IN_PROGRESS") && (
          <div className="mt-4 flex items-center gap-2.5 rounded-xl bg-[#F8FAFC] p-3.5">
            <Sparkles className="h-4 w-4 shrink-0 animate-pulse text-[#8B7CF6]" />
            <p className="text-sm text-[#94A3B8]">
              {isQueued
                ? "Your vibe check is taking a bit longer than usual..."
                : "Generating vibe check..."}
            </p>
          </div>
        )}

        {!showStreamingVibeCheck &&
          entry.aiResponseStatus === "FAILED" && (
          <div className="mt-4 rounded-xl bg-red-50 p-3.5">
            <p className="text-sm text-red-600">
              Vibe check unavailable for this entry.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
