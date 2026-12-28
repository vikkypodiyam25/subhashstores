"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

interface SalesPoint {
  date: string;
  revenue: number;
  orders: number;
}

export function SalesTrendChart({ data }: { data: SalesPoint[] }) {
  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-soft-gray">
        No order data available yet. Sales trends appear automatically as orders are placed.
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="goldArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#C6A36A" stopOpacity={0.45} />
              <stop offset="95%" stopColor="#C6A36A" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#2A4035" />
          <XAxis dataKey="date" stroke="#A4B1A8" fontSize={11} />
          <YAxis stroke="#A4B1A8" fontSize={11} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#14221D",
              border: "1px solid #3B3220",
              borderRadius: "8px",
              color: "#F3F2E9",
              fontSize: "12px",
            }}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            name="Revenue (₹)"
            stroke="#C6A36A"
            strokeWidth={2}
            fill="url(#goldArea)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
