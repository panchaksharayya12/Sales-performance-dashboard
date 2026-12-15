"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Compass,
  Eye,
  Lightbulb,
} from "lucide-react";
import {
  DashboardSkeleton,
  EmptyFilterState,
  ErrorDataState,
} from "@/components/DashboardStates";
import { useSalesData } from "@/data/SalesDataContext";
import { cn } from "@/lib/cn";
import type { InsightCategory } from "@/types/sales";

export default function BusinessInsightsPage() {
  const {
    isLoading,
    error,
    reloadData,
    filteredRecords,
    insights,
  } = useSalesData();

  const [selectedCategory, setSelectedCategory] = useState<
    "All" | InsightCategory
  >("All");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(insights.map((i) => i.category)));
    return ["All" as const, ...unique];
  }, [insights]);

  const visibleInsights = useMemo(() => {
    if (selectedCategory === "All") return insights;
    return insights.filter((i) => i.category === selectedCategory);
  }, [insights, selectedCategory]);

  if (isLoading) return <DashboardSkeleton />;
  if (error) return <ErrorDataState message={error} onRetry={reloadData} />;
  if (filteredRecords.length === 0) {
    return <EmptyFilterState contextLabel="business insights" />;
  }

  return (
    <div className="space-y-6">
      {/* Methodology Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-white p-5 shadow-[0_1px_2px_rgba(36,40,36,0.04)]">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-forest">
            <Lightbulb className="h-4 w-4 text-brass" />
            Calculated Intelligence Engine
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
            Every statement below is computed directly from the active{" "}
            <span className="font-semibold text-ink tabular-nums">
              {filteredRecords.length.toLocaleString()}
            </span>{" "}
            filtered transaction records. Empirical{" "}
            <strong className="font-semibold text-ink">
              Data Observations
            </strong>{" "}
            are explicitly separated from{" "}
            <strong className="font-semibold text-ink">
              Business Recommendations
            </strong>
            .
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
                selectedCategory === cat
                  ? "border-forest bg-forest text-white"
                  : "border-border bg-ivory-soft text-ink-muted hover:border-border-strong hover:text-ink"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Insight Cards Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {visibleInsights.map((insight, idx) => (
          <motion.article
            key={insight.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.28,
              delay: idx * 0.04,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex flex-col justify-between rounded-xl border border-border bg-white p-5 shadow-[0_1px_2px_rgba(36,40,36,0.04)]"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                  {insight.severity === "positive" && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-sage" />
                  )}
                  {insight.severity === "warning" && (
                    <AlertCircle className="h-3.5 w-3.5 text-terracotta" />
                  )}
                  {insight.severity === "neutral" && (
                    <Compass className="h-3.5 w-3.5 text-forest" />
                  )}
                  {insight.category}
                </span>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums",
                    insight.severity === "positive" &&
                      "bg-sage-tint text-[#43644B]",
                    insight.severity === "warning" &&
                      "bg-terracotta-tint text-[#B35227]",
                    insight.severity === "neutral" &&
                      "bg-ivory-muted text-forest"
                  )}
                >
                  {insight.metricBadge}
                </span>
              </div>

              <h2 className="mt-2.5 font-serif text-xl font-semibold leading-snug text-ink">
                {insight.title}
              </h2>

              {/* Distinct Data Observation Section */}
              <div className="mt-4 rounded-lg border border-ivory-muted bg-ivory-soft/70 p-3.5">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-forest">
                  <Eye className="h-3 w-3" />
                  Data Observation (Calculated)
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-ink">
                  {insight.observation}
                </p>
              </div>

              {/* Distinct Business Recommendation Section */}
              <div className="mt-3 rounded-lg border border-sage/25 bg-sage-tint/35 p-3.5">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#35543C]">
                  <Compass className="h-3 w-3" />
                  Business Recommendation
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-ink">
                  {insight.recommendation}
                </p>
              </div>
            </div>

            {/* Supporting Figures */}
            <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-ivory-muted pt-3">
              {insight.supportingFigures.map((fig) => (
                <div key={fig.label}>
                  <dt className="text-[10px] uppercase tracking-wider text-ink-subtle">
                    {fig.label}
                  </dt>
                  <dd className="mt-0.5 text-xs font-semibold text-ink tabular-nums">
                    {fig.value}
                  </dd>
                </div>
              ))}
            </dl>
          </motion.article>
        ))}
      </div>
    </div>
  );
}
