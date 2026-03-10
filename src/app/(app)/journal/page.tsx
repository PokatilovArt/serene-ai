"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { JournalForm } from "@/components/journal-form";
import { JournalTimeline } from "@/components/journal-timeline";
import { useVibeCheckStream } from "@/hooks/use-vibe-check-stream";
import type { JournalEntry } from "@/components/journal-entry-card";

const POLL_INTERVAL = 10_000; // 10 seconds

export default function JournalPage() {
  const router = useRouter();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [streamingEntryId, setStreamingEntryId] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const vibeCheck = useVibeCheckStream();

  const fetchEntries = useCallback(async () => {
    const res = await fetch("/api/entries");
    if (res.ok) {
      const data = await res.json();
      setEntries(data.entries);
    }
    setLoading(false);
  }, []);

  // Check if any entries are waiting for AI processing (including queued fallback)
  const hasPending = entries.some(
    (e) => e.aiResponseStatus === "PENDING" || e.aiResponseStatus === "IN_PROGRESS"
  ) || vibeCheck.queued;

  // Poll for updates when entries are pending
  useEffect(() => {
    if (hasPending) {
      pollRef.current = setInterval(fetchEntries, POLL_INTERVAL);
    }
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [hasPending, fetchEntries]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  // When streaming completes, update the entry in local state
  useEffect(() => {
    if (streamingEntryId && !vibeCheck.isStreaming && vibeCheck.text && !vibeCheck.error && !vibeCheck.queued) {
      setEntries((prev) =>
        prev.map((e) =>
          e.id === streamingEntryId
            ? { ...e, aiResponse: vibeCheck.text, aiResponseStatus: "COMPLETED" }
            : e
        )
      );
      setStreamingEntryId(null);
      vibeCheck.reset();
    }
  }, [streamingEntryId, vibeCheck.isStreaming, vibeCheck.text, vibeCheck.error, vibeCheck.queued, vibeCheck.reset]);

  // When polling detects a queued entry is now completed, clear queued state
  useEffect(() => {
    if (streamingEntryId && vibeCheck.queued) {
      const entry = entries.find((e) => e.id === streamingEntryId);
      if (entry && entry.aiResponseStatus === "COMPLETED" && entry.aiResponse) {
        setStreamingEntryId(null);
        vibeCheck.reset();
      }
    }
  }, [entries, streamingEntryId, vibeCheck.queued, vibeCheck.reset]);

  async function handleNewEntry(entry: JournalEntry) {
    setEntries((prev) => [entry, ...prev]);

    // Start streaming vibe check immediately
    setStreamingEntryId(entry.id);
    vibeCheck.start({
      mood: entry.mood,
      tags: entry.contextTags,
      note: entry.content,
      entryId: entry.id,
    });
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
          streamingVibeCheck={streamingEntryId ? vibeCheck.text : undefined}
          isVibeCheckStreaming={vibeCheck.isStreaming}
          queuedEntryId={vibeCheck.queued ? streamingEntryId : null}
        />
      )}
    </div>
  );
}
