"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { MonthlyRevenueTrendChart } from "@/charts/MonthlyRevenueTrendChart";
import { PaymentDistributionChart } from "@/charts/PaymentDistributionChart";
import { RegionalSalesChart } from "@/charts/RegionalSalesChart";
import { RevenueVsProfitChart } from "@/charts/RevenueVsProfitChart";
import { SalesByCategoryChart } from "@/charts/SalesByCategoryChart";
import { TopProductsChart } from "@/charts/TopProductsChart";
import {
  DashboardSkeleton,
  EmptyFilterState,
  ErrorDataState,
} from "@/components/DashboardStates";
import { KpiCard } from "@/components/KpiCard";
import { useSalesData } from "@/data/SalesDataContext";
import {
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
  formatPercent,
} from "@/lib/formatters";

export default function OverviewPage() {
  const {
    isLoading,
    error,
    reloadData,
    filteredRecords,
    kpis,
    sparklines,
    monthlyTrend,
    categoryMetrics,
    regionMetrics,
    top10Products,
    paymentMetrics,
    insights,
  } = useSalesData();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return <ErrorDataState message={error} onRetry={reloadData} />;
  }

  if (filteredRecords.length === 0) {
    return <EmptyFilterState contextLabel="sales" />;
  }

  const featuredInsights = insights.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Primary 5-KPI Executive Strip */}
      <section aria-label="Key Performance Indicators">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <KpiCard
            index={0}
            label="Total Revenue"
            comparison={kpis.totalRevenue}
            formatter={(v) => formatCurrency(v, 0)}
            previousFormatter={(v) => formatCompactCurrency(v)}
            sparkline={sparklines.revenue}
          />
          <KpiCard
            index={1}
            label="Total Profit"
            comparison={kpis.totalProfit}
            formatter={(v) => formatCurrency(v, 0)}
            previousFormatter={(v) => formatCompactCurrency(v)}
            sparkline={sparklines.profit}
          />
          <KpiCard
            index={2}
            label="Total Orders"
            subtitle="Distinct Order IDs"
            comparison={kpis.totalOrders}
            formatter={(v) => formatNumber(Math.round(v))}
            sparkline={sparklines.orders}
          />
          <KpiCard
            index={3}
            label="Units Sold"
            comparison={kpis.totalQuantity}
            formatter={(v) => formatNumber(Math.round(v))}
            sparkline={sparklines.quantity}
          />
          <KpiCard
            index={4}
            label="Profit Margin"
            comparison={kpis.profitMargin}
            formatter={(v) => formatPercent(v, 1)}
            sparkline={sparklines.margin}
            isPercentagePointDelta
          />
        </div>
      </section>

      {/* Secondary Operational Context Strip */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-white px-5 py-3.5 shadow-[0_1px_2px_rgba(36,40,36,0.03)]">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
              Avg Order Value
            </span>
            <p className="text-sm font-semibold text-ink tabular-nums">
              {formatCurrency(kpis.averageOrderValue.current, 2)}
            </p>
          </div>
          <div className="h-7 w-px bg-ivory-muted hidden sm:block" />
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
              Avg Selling Price
            </span>
            <p className="text-sm font-semibold text-ink tabular-nums">
              {formatCurrency(kpis.averageSellingPrice.current, 2)}
            </p>
          </div>
          <div className="h-7 w-px bg-ivory-muted hidden sm:block" />
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
              Active Customers
            </span>
            <p className="text-sm font-semibold text-ink tabular-nums">
              {formatNumber(kpis.distinctCustomers)}
            </p>
          </div>
          {kpis.previousPeriodLabel && (
            <>
              <div className="h-7 w-px bg-ivory-muted hidden md:block" />
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                  Comparison Baseline
                </span>
                <p className="text-xs font-medium text-ink-muted tabular-nums">
                  {kpis.previousPeriodLabel}
                </p>
              </div>
            </>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs font-medium">
          <Link
            href="/analytics"
            className="inline-flex items-center gap-1 text-forest hover:underline"
          >
            Full Analytics Suite <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Primary Visualization Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <MonthlyRevenueTrendChart data={monthlyTrend} index={0} />
        </div>
        <div className="lg:col-span-5">
          <PaymentDistributionChart data={paymentMetrics} index={1} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <RevenueVsProfitChart data={monthlyTrend} index={2} />
        </div>
        <div className="lg:col-span-5">
          <SalesByCategoryChart data={categoryMetrics} index={3} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <TopProductsChart data={top10Products} index={4} />
        </div>
        <div className="lg:col-span-5">
          <RegionalSalesChart data={regionMetrics} height={350} index={5} />
        </div>
      </div>

      {/* Executive Calculated Highlights */}
      {featuredInsights.length > 0 && (
        <section className="rounded-xl border border-border bg-white p-5 shadow-[0_1px_2px_rgba(36,40,36,0.04)]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-brass" />
              <h2 className="font-serif text-lg font-semibold text-ink">
                Live Analytical Findings
              </h2>
            </div>
            <Link
              href="/insights"
              className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline"
            >
              Explore all {insights.length} business insights{" "}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {featuredInsights.map((ins) => (
              <div
                key={ins.id}
                className="flex flex-col justify-between rounded-lg border border-ivory-muted bg-ivory-soft/60 p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
                      {ins.category}
                    </span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-forest tabular-nums border border-border">
                      {ins.metricBadge}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-ink">
                    {ins.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                    {ins.observation}
                  </p>
                </div>
                <p className="mt-3 border-t border-border pt-2 text-[11px] font-medium text-forest">
                  Action: {ins.recommendation}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
