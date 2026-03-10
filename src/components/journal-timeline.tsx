"use client";

import { useMemo } from "react";
import { Calendar } from "lucide-react";
import { JournalEntryCard, type JournalEntry } from "@/components/journal-entry-card";

interface JournalTimelineProps {
  entries: JournalEntry[];
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
  streamingEntryId?: string | null;
  streamingVibeCheck?: string;
  isVibeCheckStreaming?: boolean;
  queuedEntryId?: string | null;
}

interface DateGroup {
  label: string;
  entries: JournalEntry[];
}

function getDateLabel(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);
  const startOfLastWeek = new Date(startOfToday);
  startOfLastWeek.setDate(startOfLastWeek.getDate() - 7);

  if (date >= startOfToday) return "Today";
  if (date >= startOfYesterday) return "Yesterday";
  if (date >= startOfLastWeek) return "Last 7 Days";

  return date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

function groupByDate(entries: JournalEntry[]): DateGroup[] {
  const map = new Map<string, JournalEntry[]>();

  for (const entry of entries) {
    const label = getDateLabel(entry.createdAt);
    const group = map.get(label);
    if (group) {
      group.push(entry);
    } else {
      map.set(label, [entry]);
    }
  }

  return Array.from(map, ([label, entries]) => ({ label, entries }));
}

export function JournalTimeline({
  entries,
  onDelete,
  onEdit,
  streamingEntryId,
  streamingVibeCheck,
  isVibeCheckStreaming,
  queuedEntryId,
}: JournalTimelineProps) {
  const groups = useMemo(() => groupByDate(entries), [entries]);

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5F3FF]">
          <Calendar className="h-6 w-6 text-[#8B7CF6]" />
        </div>
        <p className="mt-4 text-sm font-medium text-[#475569]">
          No entries yet
        </p>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Start journaling above to see your timeline.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {groups.map((group) => (
        <div key={group.label}>
          {/* ── date group header ── */}
          <div className="mb-4 flex items-center gap-3">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              {group.label}
            </h3>
            <div className="h-px flex-1 bg-[#E2E8F0]" />
            <span className="text-xs text-[#94A3B8]">
              {group.entries.length}{" "}
              {group.entries.length === 1 ? "entry" : "entries"}
            </span>
          </div>

          {/* ── timeline entries ── */}
          <div className="relative space-y-4 pl-6">
            {/* vertical timeline line */}
            <div
              aria-hidden
              className="absolute bottom-2 left-[7px] top-2 w-px bg-[#E2E8F0]"
            />

            {group.entries.map((entry) => (
              <div key={entry.id} className="relative">
                {/* timeline dot */}
                <div
                  aria-hidden
                  className="absolute -left-6 top-5 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#C7BFFF] shadow-sm"
                />
                <JournalEntryCard
                  entry={entry}
                  onDelete={onDelete}
                  onEdit={onEdit}
                  isStreaming={entry.id === streamingEntryId && !!isVibeCheckStreaming}
                  streamingText={entry.id === streamingEntryId ? streamingVibeCheck : undefined}
                  isQueued={entry.id === queuedEntryId}
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
