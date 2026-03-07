"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

interface Props {
  data: { date: string; mood: string; score: number }[];
}

export function MoodChart({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 12 }}
          tickFormatter={(v) => {
            const d = new Date(v);
            return `${d.getMonth() + 1}/${d.getDate()}`;
          }}
        />
        <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 12 }} />
        <Tooltip
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const item = payload[0].payload;
            return (
              <div className="rounded-lg border bg-card p-2 shadow-sm">
                <p className="text-sm font-medium">{item.date}</p>
                <p className="text-sm text-muted-foreground capitalize">
                  {item.mood.toLowerCase()} ({item.score}/5)
                </p>
              </div>
            );
          }}
        />
        <Line
          type="monotone"
          dataKey="score"
          stroke="hsl(262, 83%, 58%)"
          strokeWidth={2}
          dot={{ fill: "hsl(262, 83%, 58%)", r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
