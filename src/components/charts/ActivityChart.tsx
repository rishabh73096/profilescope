"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ActivityDailyPoint } from "@/types/analytics";

interface ActivityChartProps {
  data: ActivityDailyPoint[];
}

export function ActivityChart({ data }: ActivityChartProps) {
  if (data.length < 2) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6 text-center text-sm text-[var(--text-secondary)]">
        Insufficient multi-day public event data to render an activity timeline chart.
      </div>
    );
  }

  return (
    <div
      className="h-56 w-full"
      role="img"
      aria-label="Bar chart of recent public GitHub events by date"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
          <CartesianGrid stroke="var(--border-subtle)" strokeDasharray="3 3" />
          <XAxis
            dataKey="label"
            stroke="var(--text-muted)"
            tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
          />
          <YAxis
            allowDecimals={false}
            stroke="var(--text-muted)"
            tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
          />
          <Tooltip
            cursor={{ fill: "var(--bg-elevated)" }}
            formatter={(val) => [Number(val ?? 0), "Public Events"]}
            labelFormatter={(label) => `Date: ${String(label)}`}
            contentStyle={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              borderRadius: "8px",
              color: "var(--text-primary)",
              fontSize: "12px",
            }}
          />
          <Bar
            dataKey="events"
            fill="#2E7D32"
            radius={[5, 5, 0, 0]}
            maxBarSize={36}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
