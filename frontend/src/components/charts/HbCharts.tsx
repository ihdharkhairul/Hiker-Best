"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const TIP = {
  contentStyle: { borderRadius: 14, border: "none", background: "#0b3b2e", color: "#fff", fontSize: 12, boxShadow: "0 12px 30px rgba(0,0,0,.25)" },
  itemStyle: { color: "#d9f99d" },
  labelStyle: { color: "#fff", fontWeight: 700 },
};
const TICK = { fill: "#94a3b8", fontSize: 11 };

export function AreaTrend({ data, xKey, yKey, id, color = "#10b981" }: { data: object[]; xKey: string; yKey: string; id: string; color?: string }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id={`g-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.42} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="rgba(148,163,184,.18)" />
        <XAxis dataKey={xKey} tickLine={false} axisLine={false} tick={TICK} />
        <YAxis tickLine={false} axisLine={false} tick={TICK} allowDecimals={false} />
        <Tooltip {...TIP} />
        <Area type="monotone" dataKey={yKey} stroke={color} strokeWidth={2.5} fill={`url(#g-${id})`}
          dot={{ r: 3.5, fill: "#fff", stroke: color, strokeWidth: 2 }} activeDot={{ r: 6 }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function HBars({ data, xKey, yKey }: { data: object[]; xKey: string; yKey: string }) {
  const colors = ["#a3e635", "#10b981", "#14b8a6", "#38bdf8", "#f59e0b"];
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, left: 4, bottom: 0 }}>
        <CartesianGrid horizontal={false} stroke="rgba(148,163,184,.18)" />
        <XAxis type="number" tickLine={false} axisLine={false} tick={TICK} allowDecimals={false} />
        <YAxis type="category" dataKey={xKey} width={92} tickLine={false} axisLine={false} tick={TICK} />
        <Tooltip {...TIP} cursor={{ fill: "rgba(148,163,184,.12)" }} />
        <Bar dataKey={yKey} radius={[0, 10, 10, 0]} barSize={16}>
          {data.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function VBars({ data, xKey, yKey, color = "#10b981" }: { data: object[]; xKey: string; yKey: string; color?: string }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="rgba(148,163,184,.18)" />
        <XAxis dataKey={xKey} tickLine={false} axisLine={false} tick={TICK} />
        <YAxis tickLine={false} axisLine={false} tick={TICK} allowDecimals={false} />
        <Tooltip {...TIP} cursor={{ fill: "rgba(148,163,184,.12)" }} />
        <Bar dataKey={yKey} fill={color} animationDuration={1400} animationEasing="ease-out" radius={[10, 10, 0, 0]} maxBarSize={34} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function Donut({ data, center }: { data: { name: string; v: number; color: string }[]; center?: string }) {
  return (
    <div className="relative h-full w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Tooltip {...TIP} />
          <Pie data={data} dataKey="v" nameKey="name" innerRadius="68%" outerRadius="92%" paddingAngle={3} stroke="none">
            {data.map((d) => <Cell key={d.name} fill={d.color} />)}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      {center && <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-center text-sm font-extrabold">{center}</div>}
    </div>
  );
}