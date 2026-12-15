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
import type { CategoryMetric } from "@/types/sales";

export function ProfitByCategoryChart({
  data,
  height = 280,
  index = 0,
}: {
  data: CategoryMetric[];
  height?: number;
  index?: number;
}) {
  return (
    <ChartCard
      title="Profit by Category"
      subtitle="Comparative category revenue against net realized profit"
      index={index}
    >
      <SafeChartContainer height={height}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 6, right: 18, left: 8, bottom: 4 }}
          barGap={3}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            horizontal={false}
            stroke="#E7E0D2"
          />
          <XAxis
            type="number"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#6D726B", fontSize: 11 }}
            tickFormatter={(v) => formatCompactCurrency(Number(v))}
          />
          <YAxis
            type="category"
            dataKey="category"
            axisLine={false}
            tickLine={false}
            width={156}
            tick={{ fill: "#242824", fontSize: 11, fontWeight: 500 }}
          />
          <Legend
            verticalAlign="top"
            align="right"
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: 11, paddingBottom: 8 }}
          />
          <Tooltip
            cursor={{ fill: "#F4F0E7", opacity: 0.7 }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const cat = payload[0].payload as CategoryMetric;
              return (
                <TerraTooltip
                  title={cat.category}
                  rows={[
                    {
                      label: "Revenue",
                      value: formatCurrency(cat.revenue),
                      color: "#D9B878",
                    },
                    {
                      label: "Profit",
                      value: formatCurrency(cat.profit),
                      color: "#668B70",
                    },
                    {
                      label: "Profit Margin",
                      value: formatPercent(cat.margin),
                    },
                  ]}
                />
              );
            }}
          />
          <Bar
            dataKey="revenue"
            name="Revenue"
            fill="#D9B878"
            radius={[0, 4, 4, 0]}
            barSize={12}
            isAnimationActive={false}
          />
          <Bar
            dataKey="profit"
            name="Profit"
            fill="#668B70"
            radius={[0, 4, 4, 0]}
            barSize={12}
            isAnimationActive={false}
          />
        </BarChart>
      </SafeChartContainer>
    </ChartCard>
  );
}
