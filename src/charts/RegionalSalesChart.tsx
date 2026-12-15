"use client";

import React, { useState } from "react";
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
import { cn } from "@/lib/cn";
import {
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
  formatPercent,
} from "@/lib/formatters";
import type { RegionMetric } from "@/types/sales";

type MetricKey = "revenue" | "profit" | "orders" | "quantity";

export function RegionalSalesChart({
  data,
  height = 280,
  index = 0,
}: {
  data: RegionMetric[];
  height?: number;
  index?: number;
}) {
  const { filters, toggleRegion } = useSalesData();
  const [metric, setMetric] = useState<MetricKey>("revenue");

  const metricLabel: Record<MetricKey, string> = {
    revenue: "Revenue",
    profit: "Profit",
    orders: "Orders",
    quantity: "Units",
  };

  return (
    <ChartCard
      title="Regional Sales Performance"
      subtitle="Compare geographic territories across revenue, profit, orders, and units"
      index={index}
      rightSlot={
        <div className="inline-flex rounded-lg border border-border bg-ivory-soft p-0.5">
          {(["revenue", "profit", "orders", "quantity"] as MetricKey[]).map(
            (key) => (
              <button
                key={key}
                type="button"
                onClick={() => setMetric(key)}
                className={cn(
                  "rounded-md px-2 py-1 text-[11px] font-medium transition-colors",
                  metric === key
                    ? "bg-forest text-white"
                    : "text-ink-muted hover:text-ink"
                )}
              >
                {metricLabel[key]}
              </button>
            )
          )}
        </div>
      }
    >
      <SafeChartContainer height={height}>
        <BarChart
          data={data}
          margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#E7E0D2"
          />
          <XAxis
            dataKey="region"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#242824", fontSize: 12, fontWeight: 500 }}
            dy={6}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#6D726B", fontSize: 11 }}
            tickFormatter={(v) =>
              metric === "revenue" || metric === "profit"
                ? formatCompactCurrency(Number(v))
                : formatNumber(Number(v))
            }
            width={58}
          />
          <Tooltip
            cursor={{ fill: "#F4F0E7", opacity: 0.7 }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const reg = payload[0].payload as RegionMetric;
              return (
                <TerraTooltip
                  title={`${reg.region} Region`}
                  rows={[
                    {
                      label: "Revenue",
                      value: formatCurrency(reg.revenue),
                      color: "#24372D",
                    },
                    {
                      label: "Profit",
                      value: formatCurrency(reg.profit),
                      color: "#668B70",
                    },
                    {
                      label: "Profit Margin",
                      value: formatPercent(reg.margin),
                    },
                    {
                      label: "Orders",
                      value: formatNumber(reg.orders),
                    },
                    {
                      label: "Units Sold",
                      value: formatNumber(reg.quantity),
                    },
                  ]}
                  footer="Click bar to filter region"
                />
              );
            }}
          />
          <Bar
            dataKey={metric}
            name={metricLabel[metric]}
            radius={[5, 5, 0, 0]}
            maxBarSize={44}
            isAnimationActive={false}
            onClick={(_entry, idx) => {
              const item = data[idx];
              if (item) toggleRegion(item.region);
            }}
            className="cursor-pointer"
          >
            {data.map((entry) => {
              const active =
                filters.regions.length === 0 ||
                filters.regions.includes(entry.region);
              const baseFill =
                metric === "profit" ? "#668B70" : "#24372D";
              return (
                <Cell
                  key={entry.region}
                  fill={active ? baseFill : "#C9D0CB"}
                />
              );
            })}
          </Bar>
        </BarChart>
      </SafeChartContainer>
    </ChartCard>
  );
}
