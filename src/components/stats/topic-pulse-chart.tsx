"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface Props {
  months: Array<Record<string, string | number>>;
  topics: Array<{ id: string; title: string; slug: string }>;
}

const TOPIC_COLORS = ["#2545c4", "#c42a1b", "#8a6700", "#14143a", "#3a6fb8", "#8a4f9e"];

function formatMonth(m: string) {
  const [year, month] = m.split("-");
  const d = new Date(parseInt(year), parseInt(month) - 1);
  return d.toLocaleDateString("en-US", { timeZone: "UTC", month: "short", year: "2-digit" });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface border border-border rounded px-3 py-2 font-mono text-xs space-y-1">
      <div className="text-text-muted text-[12px]">{formatMonth(label as string)}</div>
      {payload.map((p: { name: string; value: number; color: string }) => (
        <div key={p.name} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-text-primary">{p.name}</span>
          <span className="ml-auto text-text-muted">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

export function TopicPulseChart({ months, topics }: Props) {
  if (months.length === 0) return (
    <p className="font-mono text-xs text-text-muted py-8">No data yet</p>
  );

  return (
    <div style={{ height: 320 }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={months} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            {topics.map((t, i) => (
              <linearGradient key={t.id} id={`grad-${i}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={TOPIC_COLORS[i] ?? "#45466a"} stopOpacity={0.4} />
                <stop offset="95%" stopColor={TOPIC_COLORS[i] ?? "#45466a"} stopOpacity={0.05} />
              </linearGradient>
            ))}
          </defs>
          <XAxis
            dataKey="month"
            tickFormatter={formatMonth}
            tick={{ fontSize: 14, fontFamily: "inherit", fill: "#45466a" }}
            axisLine={{ stroke: "#a9adc4" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 14, fontFamily: "inherit", fill: "#45466a" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: "15px", fontFamily: "inherit", color: "#45466a" }}
          />
          {topics.map((t, i) => (
            <Area
              key={t.id}
              type="monotone"
              dataKey={t.title}
              stackId="1"
              stroke={TOPIC_COLORS[i] ?? "#45466a"}
              strokeWidth={1.5}
              fill={`url(#grad-${i})`}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
