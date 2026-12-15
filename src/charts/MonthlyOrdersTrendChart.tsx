"use client";

import React from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard, TerraTooltip } from "@/charts/ChartCard";
import { SafeChartContainer } from "@/charts/SafeChartContainer";
import { formatCurrency, formatNumber } from "@/lib/formatters";
import type { MonthlyPoint } from "@/types/sales";

export function MonthlyOrdersTrendChart({
  data,
  height = 280,
  index = 0,
}: {
  data: MonthlyPoint[];
  height?: number;
  index?: number;
}) {
  return (
    <ChartCard
      title="Monthly Orders Trend"
      subtitle="Distinct order volume per calendar month"
      index={index}
    >
      <SafeChartContainer height={height}>
        <LineChart
          data={data}
          margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#E7E0D2"
          />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#6D726B", fontSize: 11 }}
            dy={6}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#6D726B", fontSize: 11 }}
            tickFormatter={(v) => formatNumber(Number(v))}
            width={44}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const point = payload[0].payload as MonthlyPoint;
              return (
                <TerraTooltip
                  title={point.label}
                  rows={[
                    {
                      label: "Orders",
                      value: formatNumber(point.orders),
                      color: "#668B70",
                    },
                    {
                      label: "Units Sold",
                      value: formatNumber(point.quantity),
                    },
                    {
                      label: "Avg Order Value",
                      value: formatCurrency(point.aov, 2),
                    },
                  ]}
                />
              );
            }}
          />
          <Line
            type="monotone"
            dataKey="orders"
            name="Distinct Orders"
            stroke="#668B70"
            strokeWidth={2.25}
            isAnimationActive={false}
            dot={{ r: 3, fill: "#668B70", strokeWidth: 0 }}
            activeDot={{ r: 5, fill: "#24372D", stroke: "#FFFFFF", strokeWidth: 2 }}
          />
        </LineChart>
      </SafeChartContainer>
    </ChartCard>
  );
}
