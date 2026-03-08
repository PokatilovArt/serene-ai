"use client";

import { useEffect, useRef } from "react";
import { Mic, MicOff } from "lucide-react";
import { useVoiceInput } from "@/hooks/use-voice-input";
import { cn } from "@/lib/utils";

interface VoiceInputButtonProps {
  onTranscript: (text: string) => void;
}

export function VoiceInputButton({ onTranscript }: VoiceInputButtonProps) {
  const { transcript, isListening, isSupported, start, stop, clear } =
    useVoiceInput();
  const prevTranscriptRef = useRef("");

  useEffect(() => {
    if (transcript && transcript !== prevTranscriptRef.current) {
      onTranscript(transcript);
      prevTranscriptRef.current = transcript;
    }
  }, [transcript, onTranscript]);

  if (!isSupported) return null;

  function handleClick() {
    if (isListening) {
      stop();
      clear();
      prevTranscriptRef.current = "";
    } else {
      clear();
      prevTranscriptRef.current = "";
      start();
    }
  }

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
