"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const tooltipStyle = {
  background: "var(--bg-elevated)",
  border: "1px solid var(--line)",
  borderRadius: 12,
  color: "var(--ink)",
};

export function Sparkline({ data, color = "#0f766e" }: { data: number[]; color?: string }) {
  const chartData = data.map((value, index) => ({ index, value: Number.isFinite(value) ? value : 0 }));
  return (
    <div className="mt-2 h-10 w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <LineChart data={chartData} margin={{ top: 6, right: 2, left: 2, bottom: 2 }}>
          <Line type="monotone" dataKey="value" stroke={color} strokeWidth={1.75} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WeeklyTrackChart({
  data,
  tracks,
}: {
  data: Array<Record<string, string | number>>;
  tracks: Array<{ name: string; color: string }>;
}) {
  return (
    <div className="h-72 w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--line)" vertical={false} />
          <XAxis dataKey="day" tick={{ fill: "var(--muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: "var(--muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={tooltipStyle} />
          {tracks.map((track) => (
            <Bar key={track.name} dataKey={track.name} stackId="hours" fill={track.color} isAnimationActive={false} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DifficultyDonut({ data }: { data: Array<{ name: string; value: number; color: string }> }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const chartData = total ? data : [{ name: "None", value: 1, color: "#d6d3d1" }];
  return (
    <div className="w-full min-w-0">
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              innerRadius="62%"
              outerRadius="86%"
              startAngle={90}
              endAngle={-270}
              paddingAngle={total ? 2 : 0}
              isAnimationActive={false}
            >
              {chartData.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 flex justify-center gap-3 text-xs text-muted">
        {data.map((item) => (
          <span key={item.name}>
            {item.name} {item.value}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Heatmap({
  days,
}: {
  days: Array<{ date: string; minutes: number; weekday: number; intensity: number }>;
}) {
  const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const pad = days[0]?.weekday ?? 0;
  const cells: Array<{ date: string; minutes: number; intensity: number } | null> = [
    ...Array.from({ length: pad }, () => null),
    ...days,
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: typeof cells[] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-2">
        <div className="grid grid-rows-7 gap-1 pt-0 text-[10px] text-muted">
          {labels.map((label) => (
            <span key={label} className="flex h-3.5 items-center">
              {label}
            </span>
          ))}
        </div>
        <div className="flex gap-1">
          {weeks.map((week, wi) => (
            <div key={wi} className="grid grid-rows-7 gap-1">
              {week.map((day, di) =>
                day ? (
                  <div
                    key={day.date}
                    title={`${day.date}: ${day.minutes} min`}
                    className={`h-3.5 w-3.5 rounded-[3px] heatmap-${day.intensity}`}
                  />
                ) : (
                  <div key={`empty-${wi}-${di}`} className="h-3.5 w-3.5" />
                ),
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2 text-xs text-muted">
        Less
        {[0, 1, 2, 3, 4].map((level) => (
          <span key={level} className={`h-3.5 w-3.5 rounded-[3px] heatmap-${level}`} />
        ))}
        More
      </div>
    </div>
  );
}
