"use client";

import { useState, useCallback, useRef } from "react";

interface VibeCheckStreamOptions {
  mood: string;
  tags: string[];
  note: string;
  entryId: string;
}

interface VibeCheckStreamState {
  text: string;
  isStreaming: boolean;
  error: string | null;
}

export function useVibeCheckStream() {
  const [state, setState] = useState<VibeCheckStreamState>({
    text: "",
    isStreaming: false,
    error: null,
  });
  const abortRef = useRef<AbortController | null>(null);

  const start = useCallback(
    async ({ mood, tags, note, entryId }: VibeCheckStreamOptions) => {
      // Abort any in-flight stream
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setState({ text: "", isStreaming: true, error: null });

      let fullText = "";

      try {
        const res = await fetch("/api/vibe-check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mood, tags, note, entryId }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(
            typeof data.error === "string"
              ? data.error
              : "Failed to start vibe check"
          );
        }

        const reader = res.body?.getReader();
        if (!reader) throw new Error("No response body");

        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split("\n\n");
          // Keep the last incomplete chunk in the buffer
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data: ")) continue;

            const json = trimmed.slice(6);
            let event: { token?: string; done?: boolean; error?: string };
            try {
              event = JSON.parse(json);
            } catch {
              continue;
            }

            if (event.error) {
              throw new Error(event.error);
            }

            if (event.token) {
              fullText += event.token;
              setState((prev) => ({
                ...prev,
                text: fullText,
              }));
            }

            if (event.done) {
              // Persist the completed vibe check to the DB
              if (entryId && fullText) {
                fetch(`/api/entries/${entryId}/vibe-check`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ aiResponse: fullText }),
                }).catch(console.error);
              }
            }
          }
        }

        setState((prev) => ({ ...prev, isStreaming: false }));
      } catch (err) {
        if ((err as Error).name === "AbortError") return;

        setState((prev) => ({
          ...prev,
          isStreaming: false,
          error:
            (err as Error).message || "Something went wrong. Please try again.",
        }));
      }

      return fullText;
    },
    []
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
    setState((prev) => ({ ...prev, isStreaming: false }));
  }, []);

  return { ...state, start, stop };
}
