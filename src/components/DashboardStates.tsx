"use client";

import React from "react";
import { AlertTriangle, FilterX, RefreshCw } from "lucide-react";
import { useSalesData } from "@/data/SalesDataContext";

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading analytics data">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-36 rounded-xl border border-border bg-white p-5"
          >
            <div className="h-3 w-24 rounded bg-ivory-muted" />
            <div className="mt-5 h-7 w-32 rounded bg-ivory-muted" />
            <div className="mt-6 h-3 w-full rounded bg-ivory-soft" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="h-80 rounded-xl border border-border bg-white p-5 lg:col-span-8">
          <div className="h-4 w-44 rounded bg-ivory-muted" />
          <div className="mt-6 h-56 rounded-lg bg-ivory-soft" />
        </div>
        <div className="h-80 rounded-xl border border-border bg-white p-5 lg:col-span-4">
          <div className="h-4 w-36 rounded bg-ivory-muted" />
          <div className="mt-6 h-56 rounded-lg bg-ivory-soft" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="h-72 rounded-xl border border-border bg-white p-5">
          <div className="h-4 w-40 rounded bg-ivory-muted" />
          <div className="mt-6 h-48 rounded-lg bg-ivory-soft" />
        </div>
        <div className="h-72 rounded-xl border border-border bg-white p-5">
          <div className="h-4 w-40 rounded bg-ivory-muted" />
          <div className="mt-6 h-48 rounded-lg bg-ivory-soft" />
        </div>
      </div>
    </div>
  );
}

export function EmptyFilterState({ contextLabel }: { contextLabel?: string }) {
  const { filters, clearAllFilters } = useSalesData();

  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-white px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-terracotta-tint text-terracotta">
        <FilterX className="h-6 w-6" />
      </div>
      <h3 className="mt-4 font-serif text-xl font-medium text-ink">
        No transactions match the selected filters
      </h3>
      <p className="mt-2 max-w-md text-sm text-ink-muted">
        {contextLabel
          ? `No ${contextLabel} data exists for `
          : "No sales records match "}
        the date range{" "}
        <span className="font-medium text-ink tabular-nums">
          {filters.startDate} – {filters.endDate}
        </span>
        {filters.regions.length > 0 &&
          ` across ${filters.regions.join(", ")}`}
        {filters.categories.length > 0 &&
          ` in ${filters.categories.join(", ")}`}
        .
      </p>
      <button
        type="button"
        onClick={clearAllFilters}
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-forest px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-forest-hover active:scale-[0.98]"
      >
        <FilterX className="h-4 w-4" />
        Clear all filters
      </button>
    </div>
  );
}

export function ErrorDataState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-terracotta/30 bg-white px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-terracotta-tint text-terracotta">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="mt-4 font-serif text-xl font-medium text-ink">
        Unable to load sales intelligence dataset
      </h3>
      <p className="mt-2 max-w-md text-sm text-ink-muted">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-forest px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-forest-hover active:scale-[0.98]"
      >
        <RefreshCw className="h-4 w-4" />
        Retry loading dataset
      </button>
    </div>
  );
}
