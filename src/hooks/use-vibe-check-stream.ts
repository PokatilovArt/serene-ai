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
  queued: boolean;
}

export function useVibeCheckStream() {
  const [state, setState] = useState<VibeCheckStreamState>({
    text: "",
    isStreaming: false,
    error: null,
    queued: false,
  });
  const abortRef = useRef<AbortController | null>(null);

  const start = useCallback(
    async ({ mood, tags, note, entryId }: VibeCheckStreamOptions) => {
      // Abort any in-flight stream
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setState({ text: "", isStreaming: true, error: null, queued: false });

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
          if (data.queued) {
            setState((prev) => ({ ...prev, isStreaming: false, queued: true }));
            return fullText;
          }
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
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data: ")) continue;

            const json = trimmed.slice(6);
            let event: { token?: string; done?: boolean; error?: string; queued?: boolean };
            try {
              event = JSON.parse(json);
            } catch {
              continue;
            }

            if (event.error) {
              if (event.queued) {
                setState((prev) => ({ ...prev, isStreaming: false, queued: true }));
                return fullText;
              }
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
              // Server now handles DB persistence — no client PATCH needed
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

  const reset = useCallback(() => {
    setState({ text: "", isStreaming: false, error: null, queued: false });
  }, []);

  return { ...state, start, stop, reset };
}
