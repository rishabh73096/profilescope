"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface BarChartDatum {
  name: string;
  value: number;
  fill?: string;
}

interface RepositoryBarChartProps {
  data: BarChartDatum[];
  layout?: "horizontal" | "vertical";
  valueLabel?: string;
  ariaLabel: string;
  emptyMessage?: string;
}

export function RepositoryBarChart({
  data,
  layout = "horizontal",
  valueLabel = "Count",
  ariaLabel,
  emptyMessage = "Insufficient data to display chart.",
}: RepositoryBarChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-60 items-center justify-center rounded-xl border border-dashed border-white/[0.1] bg-[#080B12]/50 p-6 text-center text-sm text-slate-400">
        {emptyMessage}
      </div>
    );
  }

  const isVertical = layout === "vertical";

  return (
    <div className="h-64 w-full" role="img" aria-label={ariaLabel}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout={isVertical ? "vertical" : "horizontal"}
          margin={{ top: 8, right: 16, left: isVertical ? 16 : 0, bottom: 4 }}
        >
          <CartesianGrid
            stroke="rgba(255,255,255,0.06)"
            strokeDasharray="3 3"
            vertical={!isVertical}
            horizontal={isVertical || true}
          />
          {isVertical ? (
            <>
              <XAxis
                type="number"
                stroke="#64748B"
                tick={{ fill: "#94A3B8", fontSize: 11 }}
                tickFormatter={(val: number) =>
                  val >= 1000 ? `${(val / 1000).toFixed(0)}k` : String(val)
                }
              />
              <YAxis
                type="category"
                dataKey="name"
                width={90}
                stroke="#64748B"
                tick={{ fill: "#CBD5E1", fontSize: 12 }}
              />
            </>
          ) : (
            <>
              <XAxis
                dataKey="name"
                stroke="#64748B"
                tick={{ fill: "#CBD5E1", fontSize: 12 }}
              />
              <YAxis
                allowDecimals={false}
                stroke="#64748B"
                tick={{ fill: "#94A3B8", fontSize: 11 }}
              />
            </>
          )}
          <Tooltip
            cursor={{ fill: "rgba(255,255,255,0.04)" }}
            formatter={(val) => [Number(val ?? 0).toLocaleString(), valueLabel]}
            contentStyle={{
              backgroundColor: "#0F172A",
              borderColor: "rgba(255,255,255,0.12)",
              borderRadius: "10px",
              color: "#F8FAFC",
              fontSize: "12px",
            }}
            itemStyle={{ color: "#E2E8F0" }}
          />
          <Bar dataKey="value" radius={[6, 6, 6, 6]} maxBarSize={44}>
            {data.map((entry, idx) => (
              <Cell
                key={entry.name}
                fill={entry.fill ?? (idx % 2 === 0 ? "#3B82F6" : "#8B5CF6")}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
