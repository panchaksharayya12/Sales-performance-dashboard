"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard, TerraTooltip } from "@/charts/ChartCard";
import { SafeChartContainer } from "@/charts/SafeChartContainer";
import { useSalesData } from "@/data/SalesDataContext";
import {
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
  formatPercent,
} from "@/lib/formatters";
import type { CategoryMetric } from "@/types/sales";

export function SalesByCategoryChart({
  data,
  height = 260,
  index = 0,
}: {
  data: CategoryMetric[];
  height?: number;
  index?: number;
}) {
  const { filters, toggleCategory } = useSalesData();

  return (
    <ChartCard
      title="Sales by Category"
      subtitle="Click any bar to filter dashboard by product category"
      index={index}
    >
      <SafeChartContainer height={height}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 18, left: 8, bottom: 4 }}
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
                      color: "#24372D",
                    },
                    {
                      label: "Share",
                      value: formatPercent(cat.revenueShare),
                    },
                    {
                      label: "Orders",
                      value: formatNumber(cat.orders),
                    },
                    {
                      label: "Margin",
                      value: formatPercent(cat.margin),
                    },
                  ]}
                  footer="Click bar to toggle category filter"
                />
              );
            }}
          />
          <Bar
            dataKey="revenue"
            name="Revenue"
            radius={[0, 5, 5, 0]}
            barSize={24}
            isAnimationActive={false}
            onClick={(_entry, idx) => {
              const item = data[idx];
              if (item) {
                toggleCategory(item.category);
              }
            }}
            className="cursor-pointer"
          >
            {data.map((entry) => {
              const active =
                filters.categories.length === 0 ||
                filters.categories.includes(entry.category);
              return (
                <Cell
                  key={entry.category}
                  fill={active ? "#24372D" : "#C6CEC8"}
                />
              );
            })}
          </Bar>
        </BarChart>
      </SafeChartContainer>
    </ChartCard>
  );
}
