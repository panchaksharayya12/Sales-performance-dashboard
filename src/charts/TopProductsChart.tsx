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
import type { ProductMetric } from "@/types/sales";

function truncateName(name: string, max = 26): string {
  return name.length > max ? `${name.slice(0, max - 1)}…` : name;
}

export function TopProductsChart({
  data,
  height = 350,
  index = 0,
}: {
  data: ProductMetric[];
  height?: number;
  index?: number;
}) {
  const { filters, toggleProduct } = useSalesData();

  const chartData = data.map((d) => ({
    ...d,
    shortName: truncateName(d.productName, 26),
  }));

  return (
    <ChartCard
      title="Top 10 Products by Revenue"
      subtitle="Ranked product revenue performance; click any bar to isolate SKU"
      index={index}
    >
      <SafeChartContainer height={height}>
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 4, right: 20, left: 6, bottom: 4 }}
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
            dataKey="shortName"
            axisLine={false}
            tickLine={false}
            width={195}
            tick={{ fill: "#242824", fontSize: 11, fontWeight: 500 }}
          />
          <Tooltip
            cursor={{ fill: "#F4F0E7", opacity: 0.7 }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload as ProductMetric;
              return (
                <TerraTooltip
                  title={`#${p.rank} · ${p.productName}`}
                  rows={[
                    {
                      label: "Revenue",
                      value: formatCurrency(p.revenue),
                      color: "#24372D",
                    },
                    {
                      label: "Profit",
                      value: formatCurrency(p.profit),
                      color: p.margin >= 25 ? "#668B70" : "#D8784B",
                    },
                    {
                      label: "Margin",
                      value: formatPercent(p.margin),
                    },
                    {
                      label: "Units Sold",
                      value: formatNumber(p.quantity),
                    },
                    {
                      label: "Avg Discount",
                      value: formatPercent(p.avgDiscount),
                    },
                  ]}
                  footer={`${p.category} • Click to toggle product filter`}
                />
              );
            }}
          />
          <Bar
            dataKey="revenue"
            name="Revenue"
            radius={[0, 4, 4, 0]}
            barSize={19}
            isAnimationActive={false}
            onClick={(_entry, idx) => {
              const item = chartData[idx];
              if (item) toggleProduct(item.productName);
            }}
            className="cursor-pointer"
          >
            {chartData.map((entry) => {
              const active =
                filters.products.length === 0 ||
                filters.products.includes(entry.productName);
              return (
                <Cell
                  key={entry.productName}
                  fill={active ? "#24372D" : "#CFD6D0"}
                />
              );
            })}
          </Bar>
        </BarChart>
      </SafeChartContainer>
    </ChartCard>
  );
}
