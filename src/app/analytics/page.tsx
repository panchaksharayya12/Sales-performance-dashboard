"use client";

import React from "react";
import { MonthlyOrdersTrendChart } from "@/charts/MonthlyOrdersTrendChart";
import { MonthlyRevenueTrendChart } from "@/charts/MonthlyRevenueTrendChart";
import { PaymentDistributionChart } from "@/charts/PaymentDistributionChart";
import { ProfitByCategoryChart } from "@/charts/ProfitByCategoryChart";
import { RegionalSalesChart } from "@/charts/RegionalSalesChart";
import { RevenueVsProfitChart } from "@/charts/RevenueVsProfitChart";
import { SalesByCategoryChart } from "@/charts/SalesByCategoryChart";
import { TopProductsChart } from "@/charts/TopProductsChart";
import { ChartCard } from "@/charts/ChartCard";
import {
  DashboardSkeleton,
  EmptyFilterState,
  ErrorDataState,
} from "@/components/DashboardStates";
import { useSalesData } from "@/data/SalesDataContext";
import { cn } from "@/lib/cn";
import {
  formatCurrency,
  formatNumber,
  formatPercent,
} from "@/lib/formatters";

export default function SalesAnalyticsPage() {
  const {
    isLoading,
    error,
    reloadData,
    filteredRecords,
    kpis,
    monthlyTrend,
    categoryMetrics,
    regionMetrics,
    top10Products,
    paymentMetrics,
    discountImpact,
  } = useSalesData();

  if (isLoading) return <DashboardSkeleton />;
  if (error) return <ErrorDataState message={error} onRetry={reloadData} />;
  if (filteredRecords.length === 0) {
    return <EmptyFilterState contextLabel="analytics" />;
  }

  return (
    <div className="space-y-6">
      {/* Compact Analytical Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
            Net Revenue
          </p>
          <p className="mt-1 text-xl font-semibold text-ink tabular-nums">
            {formatCurrency(kpis.totalRevenue.current)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
            Net Profit
          </p>
          <p className="mt-1 text-xl font-semibold text-sage tabular-nums">
            {formatCurrency(kpis.totalProfit.current)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
            Avg Order Value
          </p>
          <p className="mt-1 text-xl font-semibold text-ink tabular-nums">
            {formatCurrency(kpis.averageOrderValue.current, 2)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
            Avg Selling Price
          </p>
          <p className="mt-1 text-xl font-semibold text-ink tabular-nums">
            {formatCurrency(kpis.averageSellingPrice.current, 2)}
          </p>
        </div>
      </div>

      {/* Temporal Trends: Monthly Revenue + Monthly Orders */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <MonthlyRevenueTrendChart data={monthlyTrend} height={280} index={0} />
        <MonthlyOrdersTrendChart data={monthlyTrend} height={280} index={1} />
      </div>

      {/* Revenue vs Profit + Payment Mode Distribution */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <RevenueVsProfitChart data={monthlyTrend} height={290} index={2} />
        </div>
        <div className="lg:col-span-5">
          <PaymentDistributionChart data={paymentMetrics} index={3} />
        </div>
      </div>

      {/* Category Suite: Sales by Category + Profit by Category */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SalesByCategoryChart data={categoryMetrics} height={270} index={4} />
        <ProfitByCategoryChart data={categoryMetrics} height={270} index={5} />
      </div>

      {/* Regional Sales + Top 10 Products */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <RegionalSalesChart data={regionMetrics} height={350} index={6} />
        </div>
        <div className="lg:col-span-7">
          <TopProductsChart data={top10Products} height={350} index={7} />
        </div>
      </div>

      {/* Discount Tier Profitability Matrix */}
      <ChartCard
        title="Discount Tier Profitability Impact"
        subtitle="Calculated margin compression across promotional discount bands"
        bodyClassName="min-h-0"
        index={8}
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                <th className="py-2.5 pr-4">Discount Band</th>
                <th className="px-4 py-2.5 text-right">Line Items</th>
                <th className="px-4 py-2.5 text-right">Distinct Orders</th>
                <th className="px-4 py-2.5 text-right">Net Revenue</th>
                <th className="px-4 py-2.5 text-right">Net Profit</th>
                <th className="pl-4 py-2.5 text-right">Realized Margin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-muted">
              {discountImpact.map((tier) => (
                <tr
                  key={tier.label}
                  className="transition-colors hover:bg-ivory-soft/60"
                >
                  <td className="py-3 pr-4 font-medium text-ink">
                    {tier.label}
                  </td>
                  <td className="px-4 py-3 text-right text-ink-muted tabular-nums">
                    {formatNumber(tier.rows)}
                  </td>
                  <td className="px-4 py-3 text-right text-ink-muted tabular-nums">
                    {formatNumber(tier.orders)}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-ink tabular-nums">
                    {formatCurrency(tier.revenue)}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-ink tabular-nums">
                    {formatCurrency(tier.profit)}
                  </td>
                  <td className="pl-4 py-3 text-right tabular-nums">
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        tier.margin >= 28
                          ? "bg-sage-tint text-[#43644B]"
                          : tier.margin >= 20
                            ? "bg-brass-tint text-[#7A5E21]"
                            : "bg-terracotta-tint text-[#B35227]"
                      )}
                    >
                      {formatPercent(tier.margin)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartCard>
    </div>
  );
}
