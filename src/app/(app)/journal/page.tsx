"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { JournalForm } from "@/components/journal-form";
import { JournalTimeline } from "@/components/journal-timeline";
import { useVibeCheckStream } from "@/hooks/use-vibe-check-stream";
import type { JournalEntry } from "@/components/journal-entry-card";

export default function JournalPage() {
  const router = useRouter();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [streamingEntryId, setStreamingEntryId] = useState<string | null>(null);

  const vibeCheck = useVibeCheckStream();

  const fetchEntries = useCallback(async () => {
    const res = await fetch("/api/entries");
    if (res.ok) {
      const data = await res.json();
      setEntries(data.entries);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  async function handleNewEntry(entry: JournalEntry) {
    setEntries((prev) => [entry, ...prev]);
    setStreamingEntryId(entry.id);

    // Start streaming the vibe check
    const fullText = await vibeCheck.start({
      mood: entry.mood,
      tags: entry.contextTags,
      note: entry.content,
      entryId: entry.id,
    });

    // Update the entry in local state with the completed response
    if (fullText) {
      setEntries((prev) =>
        prev.map((e) =>
          e.id === entry.id
            ? { ...e, aiResponse: fullText, aiResponseStatus: "COMPLETED" }
            : e
        )
      );
    }

    setStreamingEntryId(null);
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/entries/${id}`, { method: "DELETE" });
    if (res.ok) {
      setEntries((prev) => prev.filter((e) => e.id !== id));
    }
  }

  function handleEdit(id: string) {
    router.push(`/journal/${id}/edit`);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Your Journal</h1>
        <p className="text-[#64748B]">
          How are you feeling today? Write it down.
        </p>
      </div>

      <JournalForm onSuccess={handleNewEntry} />

      {loading ? (
        <p className="py-12 text-center text-[#94A3B8]">Loading...</p>
      ) : (
        <JournalTimeline
          entries={entries}
          onDelete={handleDelete}
          onEdit={handleEdit}
          streamingEntryId={streamingEntryId}
          streamingVibeCheck={
            streamingEntryId
              ? { text: vibeCheck.text, isStreaming: vibeCheck.isStreaming }
              : null
          }
        />
      )}
    </div>
  );
}
