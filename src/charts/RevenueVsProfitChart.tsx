"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard, TerraTooltip } from "@/charts/ChartCard";
import { SafeChartContainer } from "@/charts/SafeChartContainer";
import {
  formatCompactCurrency,
  formatCurrency,
  formatPercent,
} from "@/lib/formatters";
import type { MonthlyPoint } from "@/types/sales";

export function RevenueVsProfitChart({
  data,
  height = 290,
  index = 0,
}: {
  data: MonthlyPoint[];
  height?: number;
  index?: number;
}) {
  return (
    <ChartCard
      title="Revenue vs Profit"
      subtitle="Side-by-side monthly top-line revenue and realized profit"
      index={index}
    >
      <SafeChartContainer height={height}>
        <BarChart
          data={data}
          margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
          barGap={4}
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
            tickFormatter={(v) => formatCompactCurrency(Number(v))}
            width={58}
          />
          <Legend
            verticalAlign="top"
            align="right"
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: 11, paddingBottom: 10 }}
          />
          <Tooltip
            cursor={{ fill: "#F4F0E7", opacity: 0.6 }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const point = payload[0].payload as MonthlyPoint;
              return (
                <TerraTooltip
                  title={point.label}
                  rows={[
                    {
                      label: "Revenue",
                      value: formatCurrency(point.revenue),
                      color: "#24372D",
                    },
                    {
                      label: "Profit",
                      value: formatCurrency(point.profit),
                      color: "#668B70",
                    },
                    {
                      label: "Profit Margin",
                      value: formatPercent(point.margin),
                    },
                  ]}
                />
              );
            }}
          />
          <Bar
            dataKey="revenue"
            name="Revenue"
            fill="#24372D"
            radius={[4, 4, 0, 0]}
            maxBarSize={24}
            isAnimationActive={false}
          />
          <Bar
            dataKey="profit"
            name="Profit"
            fill="#668B70"
            radius={[4, 4, 0, 0]}
            maxBarSize={24}
            isAnimationActive={false}
          />
        </BarChart>
      </SafeChartContainer>
    </ChartCard>
  );
}
