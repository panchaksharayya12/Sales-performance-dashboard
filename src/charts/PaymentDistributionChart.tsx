"use client";

import React from "react";
import { Cell, Pie, PieChart, Tooltip } from "recharts";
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
import type { PaymentMetric, PaymentMode } from "@/types/sales";

const PAYMENT_COLORS: Record<PaymentMode, string> = {
  "Corporate Card": "#24372D",
  "ACH Bank Transfer": "#668B70",
  "Digital Wallet": "#D9B878",
  "Net-30 Invoice": "#D8784B",
};

export function PaymentDistributionChart({
  data,
  index = 0,
}: {
  data: PaymentMetric[];
  index?: number;
}) {
  const { filters, togglePaymentMode } = useSalesData();
  const totalRevenue = data.reduce((s, d) => s + d.revenue, 0);

  return (
    <ChartCard
      title="Payment Mode Distribution"
      subtitle="Revenue share & average order value by settlement channel"
      index={index}
    >
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
        <div className="relative h-[220px] w-full max-w-[220px] shrink-0">
          <SafeChartContainer height={220}>
            <PieChart>
              <Pie
                data={data}
                dataKey="revenue"
                nameKey="paymentMode"
                innerRadius={62}
                outerRadius={88}
                paddingAngle={2.5}
                stroke="#FFFFFF"
                strokeWidth={2}
                isAnimationActive={false}
                onClick={(_entry, idx) => {
                  const item = data[idx];
                  if (item) {
                    togglePaymentMode(item.paymentMode);
                  }
                }}
                className="cursor-pointer outline-none"
              >
                {data.map((entry) => {
                  const active =
                    filters.paymentModes.length === 0 ||
                    filters.paymentModes.includes(entry.paymentMode);
                  return (
                    <Cell
                      key={entry.paymentMode}
                      fill={PAYMENT_COLORS[entry.paymentMode]}
                      opacity={active ? 1 : 0.3}
                    />
                  );
                })}
              </Pie>
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const p = payload[0].payload as PaymentMetric;
                  return (
                    <TerraTooltip
                      title={p.paymentMode}
                      rows={[
                        {
                          label: "Revenue",
                          value: formatCurrency(p.revenue),
                          color: PAYMENT_COLORS[p.paymentMode],
                        },
                        {
                          label: "Rev Share",
                          value: formatPercent(p.revenueShare),
                        },
                        {
                          label: "Orders",
                          value: formatNumber(p.orders),
                        },
                        {
                          label: "Avg Order Value",
                          value: formatCurrency(p.aov, 2),
                        },
                      ]}
                      footer="Click slice to toggle filter"
                    />
                  );
                }}
              />
            </PieChart>
          </SafeChartContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
              Total Sales
            </span>
            <span className="mt-0.5 text-base font-semibold text-ink tabular-nums">
              {formatCompactCurrency(totalRevenue)}
            </span>
          </div>
        </div>

        <div className="w-full flex-1 space-y-2">
          {data.map((entry) => {
            const active =
              filters.paymentModes.length === 0 ||
              filters.paymentModes.includes(entry.paymentMode);
            return (
              <button
                key={entry.paymentMode}
                type="button"
                onClick={() => togglePaymentMode(entry.paymentMode)}
                className={cn(
                  "flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-all hover:border-border-strong",
                  active
                    ? "border-border bg-ivory-soft/60"
                    : "border-transparent bg-ivory-soft/30 opacity-50"
                )}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor: PAYMENT_COLORS[entry.paymentMode],
                    }}
                  />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink">
                      {entry.paymentMode}
                    </p>
                    <p className="text-[11px] text-ink-subtle tabular-nums">
                      {formatNumber(entry.orders)} orders • AOV{" "}
                      {formatCurrency(entry.aov, 0)}
                    </p>
                  </div>
                </div>
                <div className="ml-2 text-right tabular-nums">
                  <p className="font-semibold text-ink">
                    {formatPercent(entry.revenueShare)}
                  </p>
                  <p className="text-[11px] text-ink-subtle">
                    {formatCompactCurrency(entry.revenue)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </ChartCard>
  );
}
