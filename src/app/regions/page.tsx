"use client";

import React, { useState } from "react";
import { MapPin } from "lucide-react";
import { RegionalGeoMap } from "@/charts/RegionalGeoMap";
import { RegionalSalesChart } from "@/charts/RegionalSalesChart";
import { ChartCard } from "@/charts/ChartCard";
import {
  DashboardSkeleton,
  EmptyFilterState,
  ErrorDataState,
} from "@/components/DashboardStates";
import { useSalesData } from "@/data/SalesDataContext";
import { cn } from "@/lib/cn";
import {
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
  formatPercent,
} from "@/lib/formatters";

export default function RegionalPerformancePage() {
  const {
    isLoading,
    error,
    reloadData,
    filteredRecords,
    regionMetrics,
    cityMetrics,
    filters,
    toggleRegion,
  } = useSalesData();

  const [tab, setTab] = useState<"regions" | "cities">("regions");

  if (isLoading) return <DashboardSkeleton />;
  if (error) return <ErrorDataState message={error} onRetry={reloadData} />;
  if (filteredRecords.length === 0) {
    return <EmptyFilterState contextLabel="regional performance" />;
  }

  return (
    <div className="space-y-6">
      {/* Regional Scorecards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {regionMetrics.map((reg) => {
          const active = filters.regions.includes(reg.region);
          return (
            <button
              key={reg.region}
              type="button"
              onClick={() => toggleRegion(reg.region)}
              className={cn(
                "rounded-xl border bg-white p-4 text-left transition-all hover:border-border-strong",
                active
                  ? "border-forest ring-2 ring-forest/15"
                  : "border-border"
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-forest">
                  {reg.region}
                </span>
                <span className="rounded-full bg-ivory-soft px-2 py-0.5 text-[11px] font-semibold text-ink-muted tabular-nums">
                  {formatPercent(reg.revenueShare)}
                </span>
              </div>
              <p className="mt-2 text-xl font-semibold text-ink tabular-nums">
                {formatCompactCurrency(reg.revenue)}
              </p>
              <div className="mt-2 flex items-center justify-between text-xs text-ink-muted tabular-nums">
                <span>Profit: {formatCompactCurrency(reg.profit)}</span>
                <span
                  className={cn(
                    "font-semibold",
                    reg.margin >= 27 ? "text-sage" : "text-ink"
                  )}
                >
                  {formatPercent(reg.margin)}
                </span>
              </div>
              <div className="mt-2 border-t border-ivory-muted pt-2 text-[11px] text-ink-subtle tabular-nums">
                {formatNumber(reg.orders)} orders •{" "}
                {formatNumber(reg.quantity)} units
              </div>
            </button>
          );
        })}
      </div>

      {/* Map + Comparative Chart */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <RegionalGeoMap cities={cityMetrics} index={0} />
        </div>
        <div className="xl:col-span-5">
          <RegionalSalesChart data={regionMetrics} height={360} index={1} />
        </div>
      </div>

      {/* Territory & City Comparison Table */}
      <ChartCard
        title="Territory & City Breakdown"
        subtitle="Click any region row to cross-filter the workspace"
        bodyClassName="min-h-0"
        index={2}
        rightSlot={
          <div className="inline-flex rounded-lg border border-border bg-ivory-soft p-0.5">
            <button
              type="button"
              onClick={() => setTab("regions")}
              className={cn(
                "rounded-md px-3 py-1 text-xs font-medium transition-colors",
                tab === "regions"
                  ? "bg-forest text-white"
                  : "text-ink-muted hover:text-ink"
              )}
            >
              By Region ({regionMetrics.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("cities")}
              className={cn(
                "rounded-md px-3 py-1 text-xs font-medium transition-colors",
                tab === "cities"
                  ? "bg-forest text-white"
                  : "text-ink-muted hover:text-ink"
              )}
            >
              By City ({cityMetrics.length})
            </button>
          </div>
        }
      >
        <div className="overflow-x-auto">
          {tab === "regions" ? (
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                  <th className="py-3 pr-4">Region</th>
                  <th className="px-4 py-3">Leading Category</th>
                  <th className="px-4 py-3 text-right">Revenue</th>
                  <th className="px-4 py-3 text-right">Profit</th>
                  <th className="px-4 py-3 text-right">Margin</th>
                  <th className="px-4 py-3 text-right">Orders</th>
                  <th className="px-4 py-3 text-right">Units Sold</th>
                  <th className="pl-4 py-3 text-right">Avg Order Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-muted">
                {regionMetrics.map((reg) => {
                  const selected = filters.regions.includes(reg.region);
                  return (
                    <tr
                      key={reg.region}
                      onClick={() => toggleRegion(reg.region)}
                      className={cn(
                        "cursor-pointer transition-colors hover:bg-ivory-soft/75",
                        selected && "bg-sage-tint/35"
                      )}
                    >
                      <td className="py-3 pr-4 font-semibold text-ink">
                        {reg.region}
                      </td>
                      <td className="px-4 py-3 text-xs text-ink-muted">
                        {reg.topCategory ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-ink tabular-nums">
                        {formatCurrency(reg.revenue)}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-ink tabular-nums">
                        {formatCurrency(reg.profit)}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold",
                            reg.margin >= 28
                              ? "bg-sage-tint text-[#43644B]"
                              : "bg-brass-tint text-[#7A5E21]"
                          )}
                        >
                          {formatPercent(reg.margin)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-ink-muted tabular-nums">
                        {formatNumber(reg.orders)}
                      </td>
                      <td className="px-4 py-3 text-right text-ink-muted tabular-nums">
                        {formatNumber(reg.quantity)}
                      </td>
                      <td className="pl-4 py-3 text-right text-ink tabular-nums">
                        {formatCurrency(reg.aov, 2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                  <th className="py-3 pr-4">City</th>
                  <th className="px-4 py-3">Region</th>
                  <th className="px-4 py-3 text-right">Coordinates</th>
                  <th className="px-4 py-3 text-right">Revenue</th>
                  <th className="px-4 py-3 text-right">Profit</th>
                  <th className="px-4 py-3 text-right">Margin</th>
                  <th className="px-4 py-3 text-right">Orders</th>
                  <th className="pl-4 py-3 text-right">Units</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-muted">
                {cityMetrics.map((city) => (
                  <tr
                    key={city.city}
                    onClick={() => toggleRegion(city.region)}
                    className="cursor-pointer transition-colors hover:bg-ivory-soft/75"
                  >
                    <td className="py-3 pr-4 font-medium text-ink">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-forest" />
                        {city.city}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-muted">
                      {city.region}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[11px] text-ink-subtle tabular-nums">
                      {city.lat.toFixed(2)}, {city.lng.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-ink tabular-nums">
                      {formatCurrency(city.revenue)}
                    </td>
                    <td className="px-4 py-3 text-right text-ink tabular-nums">
                      {formatCurrency(city.profit)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold",
                          city.margin >= 29
                            ? "bg-sage-tint text-[#43644B]"
                            : city.margin >= 24
                              ? "bg-brass-tint text-[#7A5E21]"
                              : "bg-terracotta-tint text-[#B35227]"
                        )}
                      >
                        {formatPercent(city.margin)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-ink-muted tabular-nums">
                      {formatNumber(city.orders)}
                    </td>
                    <td className="pl-4 py-3 text-right text-ink-muted tabular-nums">
                      {formatNumber(city.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </ChartCard>
    </div>
  );
}
