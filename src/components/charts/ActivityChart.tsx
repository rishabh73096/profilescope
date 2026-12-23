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
      <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-white/[0.1] bg-[#080B12]/50 p-6 text-center text-sm text-slate-400">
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
          <CartesianGrid stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
          <XAxis
            dataKey="label"
            stroke="#64748B"
            tick={{ fill: "#94A3B8", fontSize: 11 }}
          />
          <YAxis
            allowDecimals={false}
            stroke="#64748B"
            tick={{ fill: "#94A3B8", fontSize: 11 }}
          />
          <Tooltip
            cursor={{ fill: "rgba(255,255,255,0.04)" }}
            formatter={(val) => [Number(val ?? 0), "Public Events"]}
            labelFormatter={(label) => `Date: ${String(label)}`}
            contentStyle={{
              backgroundColor: "#0F172A",
              borderColor: "rgba(255,255,255,0.12)",
              borderRadius: "10px",
              color: "#F8FAFC",
              fontSize: "12px",
            }}
          />
          <Bar
            dataKey="events"
            fill="#3B82F6"
            radius={[5, 5, 0, 0]}
            maxBarSize={36}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
