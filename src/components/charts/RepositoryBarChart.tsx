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
      <div className="flex h-60 items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6 text-center text-sm text-[var(--text-secondary)]">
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
            stroke="var(--border-subtle)"
            strokeDasharray="3 3"
            vertical={!isVertical}
            horizontal
          />
          {isVertical ? (
            <>
              <XAxis
                type="number"
                stroke="var(--text-muted)"
                tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                tickFormatter={(val: number) =>
                  val >= 1000 ? `${(val / 1000).toFixed(0)}k` : String(val)
                }
              />
              <YAxis
                type="category"
                dataKey="name"
                width={90}
                stroke="var(--text-muted)"
                tick={{ fill: "var(--text-primary)", fontSize: 12 }}
              />
            </>
          ) : (
            <>
              <XAxis
                dataKey="name"
                stroke="var(--text-muted)"
                tick={{ fill: "var(--text-primary)", fontSize: 12 }}
              />
              <YAxis
                allowDecimals={false}
                stroke="var(--text-muted)"
                tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
              />
            </>
          )}
          <Tooltip
            cursor={{ fill: "var(--bg-elevated)" }}
            formatter={(val) => [Number(val ?? 0).toLocaleString(), valueLabel]}
            contentStyle={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              borderRadius: "8px",
              color: "var(--text-primary)",
              fontSize: "12px",
            }}
            itemStyle={{ color: "var(--text-primary)" }}
          />
          <Bar dataKey="value" radius={[6, 6, 6, 6]} maxBarSize={44}>
            {data.map((entry, idx) => (
              <Cell
                key={entry.name}
                fill={entry.fill ?? (idx % 2 === 0 ? "#2E7D32" : "#0284C7")}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
