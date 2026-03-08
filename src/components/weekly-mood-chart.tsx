"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const MOOD_CONFIG: Record<string, { label: string; color: string; emoji: string }> = {
  HAPPY:       { label: "Happy",       color: "#F59E0B", emoji: "😊" },
  CALM:        { label: "Calm",        color: "#38BDF8", emoji: "😌" },
  ANXIOUS:     { label: "Anxious",     color: "#FB923C", emoji: "😰" },
  OVERWHELMED: { label: "Overwhelmed", color: "#FB7185", emoji: "😩" },
  SAD:         { label: "Sad",         color: "#818CF8", emoji: "😢" },
};

interface MoodDistribution {
  mood: string;
  count: number;
}

interface WeeklyData {
  distribution: MoodDistribution[];
  total: number;
}

export function WeeklyMoodChart() {
  const [data, setData] = useState<WeeklyData | null>(null);

  useEffect(() => {
    fetch("/api/mood-stats/weekly")
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) {
    return (
      <Card className="border-transparent shadow-sm">
        <CardContent className="flex h-[280px] items-center justify-center">
          <p className="text-sm text-[#94A3B8]">Loading...</p>
        </CardContent>
      </Card>
    );
  }

  const chartData = data.distribution.map((d) => ({
    ...d,
    label: MOOD_CONFIG[d.mood]?.label ?? d.mood,
    emoji: MOOD_CONFIG[d.mood]?.emoji ?? "",
    color: MOOD_CONFIG[d.mood]?.color ?? "#94A3B8",
  }));

  const hasEntries = data.total > 0;

  return (
    <Card className="border-transparent shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold tracking-tight">
          Weekly Mood Distribution
        </CardTitle>
        <CardDescription>
          {hasEntries
            ? `${data.total} ${data.total === 1 ? "entry" : "entries"} in the last 7 days`
            : "No entries in the last 7 days"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {hasEntries ? (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 4, bottom: 4, left: -16 }}
            >
              <XAxis
                dataKey="emoji"
                tick={{ fontSize: 18 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12, fill: "#94A3B8" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: "rgba(139, 124, 246, 0.06)" }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const item = payload[0].payload;
                  return (
                    <div className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 shadow-sm">
                      <p className="text-sm font-medium text-[#0F172A]">
                        {item.emoji} {item.label}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {item.count} {item.count === 1 ? "entry" : "entries"}
                      </p>
                    </div>
                  );
                }}
              />
              <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={48}>
                {chartData.map((entry) => (
                  <Cell key={entry.mood} fill={entry.color} fillOpacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-[240px] items-center justify-center">
            <p className="text-sm text-[#94A3B8]">
              Start journaling to see your weekly mood breakdown.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
