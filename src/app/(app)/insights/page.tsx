"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MoodChart } from "@/components/mood-chart";
import { WeeklyMoodChart } from "@/components/weekly-mood-chart";

interface MoodStats {
  stats: { date: string; mood: string; score: number }[];
  avgScore: number;
  totalEntries: number;
}

export default function InsightsPage() {
  const [data, setData] = useState<MoodStats | null>(null);

  useEffect(() => {
    fetch("/api/mood-stats")
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) {
    return <p className="text-center text-muted-foreground">Loading...</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Insights</h1>
        <p className="text-muted-foreground">Your mood trends over the last 30 days</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Average Mood
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{data.avgScore || "—"}</p>
            <p className="text-xs text-muted-foreground">out of 5</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Entries
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{data.totalEntries}</p>
            <p className="text-xs text-muted-foreground">last 30 days</p>
          </CardContent>
        </Card>
      </div>

      <WeeklyMoodChart />

      {data.stats.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Mood Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <MoodChart data={data.stats} />
          </CardContent>
        </Card>
      ) : (
        <p className="text-center text-muted-foreground py-12">
          Start journaling to see your mood trends here.
        </p>
      )}
    </div>
  );
}
