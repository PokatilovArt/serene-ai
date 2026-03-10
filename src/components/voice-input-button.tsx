"use client";

import { useEffect, useRef, useCallback } from "react";
import { Mic, MicOff } from "lucide-react";
import { useVoiceInput } from "@/hooks/use-voice-input";
import { cn } from "@/lib/utils";

interface VoiceInputButtonProps {
  onTranscript: (text: string) => void;
}

export function VoiceInputButton({ onTranscript }: VoiceInputButtonProps) {
  const { transcript, isListening, isSupported, start, stop, clear } =
    useVoiceInput();
  const wasListeningRef = useRef(false);

  // Emit transcript only once — when recording stops and we have text
  useEffect(() => {
    if (wasListeningRef.current && !isListening && transcript) {
      onTranscript(transcript);
      clear();
    }
    wasListeningRef.current = isListening;
  }, [isListening, transcript, onTranscript, clear]);

  if (!isSupported) return null;

  const handleClick = useCallback(() => {
    if (isListening) {
      stop();
    } else {
      clear();
      start();
    }
  }, [isListening, start, stop, clear]);

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-all duration-200",
        isListening
          ? "border-red-300 bg-red-50 text-red-600"
          : "border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#C7BFFF] hover:text-[#475569]"
      )}
    >
      {isListening ? (
        <>
          <MicOff className="h-3.5 w-3.5 animate-pulse" />
          Listening...
        </>
      ) : (
        <>
          <Mic className="h-3.5 w-3.5" />
          Tap to speak
        </>
      )}
    </button>
  );
}
