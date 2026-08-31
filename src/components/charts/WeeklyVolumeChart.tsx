"use client";

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";

export function WeeklyVolumeChart({ data }: { data: { day: string; n: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#EAEFF0" />
        <XAxis
          dataKey="day"
          tickLine={false}
          axisLine={false}
          tick={{ fill: "#5C6B74", fontSize: 12 }}
        />
        <YAxis tickLine={false} axisLine={false} tick={{ fill: "#5C6B74", fontSize: 12 }} allowDecimals={false} />
        <Tooltip
          cursor={{ fill: "#E3F1F0" }}
          contentStyle={{
            borderRadius: 10,
            border: "1px solid #DDE4E6",
            fontSize: 12.5,
            boxShadow: "0 4px 16px rgba(15,31,39,0.08)",
          }}
        />
        <Bar dataKey="n" name="Appointments" fill="#0F6E71" radius={[6, 6, 0, 0]} maxBarSize={36} />
      </BarChart>
    </ResponsiveContainer>
  );
}
