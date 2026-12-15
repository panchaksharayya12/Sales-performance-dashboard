"use client";

import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard, TerraTooltip } from "@/charts/ChartCard";
import { SafeChartContainer } from "@/charts/SafeChartContainer";
import {
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
  formatPercent,
} from "@/lib/formatters";
import type { MonthlyPoint } from "@/types/sales";

export function MonthlyRevenueTrendChart({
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
      title="Monthly Revenue Trend"
      subtitle="Aggregated net sales over the selected reporting window"
      index={index}
    >
      <SafeChartContainer height={height}>
        <AreaChart
          data={data}
          margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="tlRevenueGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#24372D" stopOpacity={0.2} />
              <stop offset="100%" stopColor="#24372D" stopOpacity={0.01} />
            </linearGradient>
          </defs>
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
          <Tooltip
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
                      label: "Margin",
                      value: formatPercent(point.margin),
                    },
                    {
                      label: "Orders",
                      value: formatNumber(point.orders),
                    },
                  ]}
                />
              );
            }}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            name="Revenue"
            stroke="#24372D"
            strokeWidth={2.25}
            fill="url(#tlRevenueGrad)"
            isAnimationActive={false}
            activeDot={{ r: 5, fill: "#24372D", stroke: "#FFFFFF", strokeWidth: 2 }}
          />
        </AreaChart>
      </SafeChartContainer>
    </ChartCard>
  );
}
