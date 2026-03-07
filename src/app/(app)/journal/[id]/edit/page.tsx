"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  MOOD_OPTIONS,
  CONTEXT_TAG_OPTIONS,
  type ContextTag,
} from "@/lib/validations";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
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

const MIN_CHARS = 50;

export default function EditEntryPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [content, setContent] = useState("");
  const [mood, setMood] = useState<string | null>(null);
  const [contextTags, setContextTags] = useState<ContextTag[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/entries/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error("Not found");
        return r.json();
      })
      .then((entry) => {
        setContent(entry.content);
        setMood(entry.mood);
        setContextTags(entry.contextTags ?? []);
        setLoading(false);
      })
      .catch(() => {
        router.push("/journal");
      });
  }, [id, router]);

  function toggleTag(tag: ContextTag) {
    setContextTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  const charCount = content.trim().length;
  const contentValid = charCount >= MIN_CHARS;

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!mood || !contentValid) return;

    setSaving(true);
    setError("");

    const res = await fetch(`/api/entries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: content.trim(), mood, contextTags }),
    });

    setSaving(false);

    if (!res.ok) {
      setError("Failed to update entry.");
      return;
    }

    router.push("/journal");
  }

  if (loading) {
    return <p className="py-12 text-center text-[#94A3B8]">Loading...</p>;
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => router.push("/journal")}
        className="flex items-center gap-1.5 text-sm text-[#64748B] hover:text-[#0F172A]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to journal
      </button>

      <Card className="border-transparent bg-white shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold tracking-tight">
            Edit Entry
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-6">
            {/* mood */}
            <div>
              <p className="mb-3 text-sm font-medium text-[#475569]">Mood</p>
              <div className="flex flex-wrap gap-2">
                {MOOD_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setMood(option.value)}
                    className={cn(
                      "flex flex-col items-center rounded-xl border border-[#E2E8F0] px-4 py-3 transition-all duration-200 hover:border-[#C7BFFF] hover:bg-[#F5F3FF]",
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
            </div>

            {/* context tags */}
            <div>
              <p className="mb-3 text-sm font-medium text-[#475569]">
                Tags{" "}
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

            {/* content */}
            <div>
              <p className="mb-3 text-sm font-medium text-[#475569]">
                Reflection
              </p>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={5}
                className="resize-none border-[#E2E8F0] bg-[#F8FAFC] focus-visible:border-[#C7BFFF] focus-visible:ring-[#8B7CF6]/20"
              />
              <p className="mt-2 text-xs text-[#94A3B8]">
                {charCount} characters
                {!contentValid && ` (${MIN_CHARS - charCount} more needed)`}
              </p>
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={saving || !mood || !contentValid}
                className="rounded-xl bg-[#8B7CF6] px-6 shadow-sm shadow-[#8B7CF6]/20 hover:bg-[#7A6AE5]"
              >
                {saving ? "Saving..." : "Save Changes"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="rounded-xl"
                onClick={() => router.push("/journal")}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
