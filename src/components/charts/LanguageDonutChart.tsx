"use client";

import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { LanguageStat } from "@/types/analytics";

interface LanguageDonutChartProps {
  data: LanguageStat[];
}

export function LanguageDonutChart({ data }: LanguageDonutChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-white/[0.1] bg-[#080B12]/50 p-6 text-center text-sm text-slate-400">
        No repository language byte counts available to chart.
      </div>
    );
  }

  return (
    <div
      className="h-72 w-full"
      role="img"
      aria-label="Donut chart showing programming language distribution by byte count"
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="bytes"
            nameKey="name"
            cx="50%"
            cy="46%"
            innerRadius={58}
            outerRadius={88}
            paddingAngle={2}
            stroke="rgba(8, 11, 18, 0.9)"
            strokeWidth={2}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value, name) => {
              const num = Number(value ?? 0);
              const item = data.find((d) => d.name === name);
              const pct = item ? ` (${item.percentage.toFixed(1)}%)` : "";
              return [`${num.toLocaleString()} bytes${pct}`, String(name)];
            }}
            contentStyle={{
              backgroundColor: "#0F172A",
              borderColor: "rgba(255,255,255,0.12)",
              borderRadius: "10px",
              color: "#F8FAFC",
              fontSize: "12px",
            }}
            itemStyle={{ color: "#E2E8F0" }}
          />
          <Legend
            verticalAlign="bottom"
            height={36}
            wrapperStyle={{ fontSize: "12px", color: "#94A3B8" }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
