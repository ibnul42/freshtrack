"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function DashboardChart({ data }: { data: any[] }) {
  return (
    <div style={{ width: "100%", height: 400 }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
          <XAxis dataKey="lcNumber" />
          <YAxis />
          <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
          <Legend />
          <Bar dataKey="totalCost" fill="#8884d8" name="Total Cost" />
          <Bar dataKey="sellingRevenue" fill="#82ca9d" name="Revenue" />
          <Bar dataKey="profitLoss" fill="#ff7300" name="Profit/Loss" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
