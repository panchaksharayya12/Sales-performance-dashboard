"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  Check,
  ChevronDown,
  Filter,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useSalesData } from "@/data/SalesDataContext";
import { cn } from "@/lib/cn";
import { formatDisplayDate } from "@/lib/formatters";
import type {
  CategoryName,
  DatePreset,
  PaymentMode,
  RegionName,
} from "@/types/sales";

const DATE_PRESETS: Array<{ id: DatePreset; label: string; hint: string }> = [
  { id: "ytd_2026", label: "2026 YTD", hint: "Jan 1 – Dec 15, 2026" },
  { id: "last_30", label: "Last 30 Days", hint: "Rolling 30-day window" },
  { id: "last_90", label: "Last 90 Days", hint: "Rolling 90-day window" },
  { id: "last_6m", label: "Last 6 Months", hint: "Rolling 183-day window" },
  { id: "last_12m", label: "Last 12 Months", hint: "Rolling 365-day window" },
  { id: "full", label: "Full Dataset", hint: "Complete 2024–2026 ledger" },
];

export function DateRangeControl() {
  const {
    filters,
    availableOptions,
    setDatePreset,
    setCustomDateRange,
  } = useSalesData();
  const [open, setOpen] = useState(false);
  const [draftStart, setDraftStart] = useState(filters.startDate);
  const [draftEnd, setDraftEnd] = useState(filters.endDate);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraftStart(filters.startDate);
    setDraftEnd(filters.endDate);
  }, [filters.startDate, filters.endDate]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const currentPresetLabel =
    DATE_PRESETS.find((p) => p.id === filters.datePreset)?.label ?? "Custom";

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Select date range"
        className={cn(
          "inline-flex items-center gap-2 rounded-lg border bg-white px-3 py-1.5 text-xs font-medium text-ink transition-all hover:border-border-strong active:scale-[0.99]",
          open ? "border-forest ring-2 ring-forest/10" : "border-border"
        )}
      >
        <Calendar className="h-3.5 w-3.5 text-forest" />
        <span className="font-semibold text-forest">{currentPresetLabel}</span>
        <span className="hidden text-ink-muted tabular-nums sm:inline">
          {filters.startDate ? formatDisplayDate(filters.startDate) : "—"} –{" "}
          {filters.endDate ? formatDisplayDate(filters.endDate) : "—"}
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-ink-subtle transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 z-50 mt-2 w-80 rounded-xl border border-border bg-white p-3 shadow-lg"
          >
            <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
              Reporting Period
            </p>
            <div className="space-y-1">
              {DATE_PRESETS.map((preset) => {
                const active = filters.datePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setDatePreset(preset.id);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors",
                      active
                        ? "bg-forest text-white"
                        : "text-ink hover:bg-ivory-soft"
                    )}
                  >
                    <div>
                      <p className="font-medium">{preset.label}</p>
                      <p
                        className={cn(
                          "text-[11px]",
                          active ? "text-ivory/75" : "text-ink-subtle"
                        )}
                      >
                        {preset.hint}
                      </p>
                    </div>
                    {active && <Check className="h-3.5 w-3.5 text-brass" />}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 border-t border-ivory-muted pt-3">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                Custom Range
              </p>
              <div className="grid grid-cols-2 gap-2">
                <label className="block text-[11px] text-ink-muted">
                  From
                  <input
                    type="date"
                    value={draftStart}
                    min={availableOptions.minDate}
                    max={availableOptions.maxDate}
                    onChange={(e) => setDraftStart(e.target.value)}
                    className="mt-1 w-full rounded-md border border-border bg-ivory-soft px-2 py-1 text-xs text-ink tabular-nums focus:border-forest focus:outline-none"
                  />
                </label>
                <label className="block text-[11px] text-ink-muted">
                  To
                  <input
                    type="date"
                    value={draftEnd}
                    min={availableOptions.minDate}
                    max={availableOptions.maxDate}
                    onChange={(e) => setDraftEnd(e.target.value)}
                    className="mt-1 w-full rounded-md border border-border bg-ivory-soft px-2 py-1 text-xs text-ink tabular-nums focus:border-forest focus:outline-none"
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (draftStart && draftEnd) {
                    setCustomDateRange(draftStart, draftEnd);
                    setOpen(false);
                  }
                }}
                className="mt-2.5 w-full rounded-lg bg-forest py-1.5 text-xs font-medium text-white transition-colors hover:bg-forest-hover"
              >
                Apply Custom Dates
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function GlobalFilterControl() {
  const {
    filters,
    availableOptions,
    activeFilterCount,
    toggleRegion,
    toggleCategory,
    toggleProduct,
    togglePaymentMode,
    clearAllFilters,
  } = useSalesData();
  const [open, setOpen] = useState(false);
  const [productQuery, setProductQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const dimensionCount =
    filters.regions.length +
    filters.categories.length +
    filters.products.length +
    filters.paymentModes.length;

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    if (!q) return availableOptions.products;
    return availableOptions.products.filter((p) =>
      p.toLowerCase().includes(q)
    );
  }, [availableOptions.products, productQuery]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Toggle global filters"
        className={cn(
          "inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all active:scale-[0.99]",
          dimensionCount > 0 || open
            ? "border-forest bg-forest text-white"
            : "border-border bg-white text-ink hover:border-border-strong"
        )}
      >
        <SlidersHorizontal className="h-3.5 w-3.5" />
        <span>Filters</span>
        {dimensionCount > 0 && (
          <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brass px-1 text-[10px] font-bold text-ink tabular-nums">
            {dimensionCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-x-3 top-16 z-50 max-h-[82vh] overflow-y-auto rounded-xl border border-border bg-white p-4 shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-[460px]"
          >
            <div className="flex items-center justify-between border-b border-ivory-muted pb-3">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-forest" />
                <h3 className="text-sm font-semibold text-ink">
                  Global Dimension Filters
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="text-xs font-medium text-terracotta hover:underline"
                  >
                    Clear all
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close filters"
                  className="rounded-md p-1 text-ink-subtle hover:bg-ivory-soft hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              {/* Regions */}
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  Region
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {availableOptions.regions.map((region: RegionName) => {
                    const selected = filters.regions.includes(region);
                    return (
                      <button
                        key={region}
                        type="button"
                        onClick={() => toggleRegion(region)}
                        className={cn(
                          "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                          selected
                            ? "border-forest bg-forest text-white"
                            : "border-border bg-ivory-soft text-ink hover:border-border-strong"
                        )}
                      >
                        {region}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Categories */}
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  Category
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {availableOptions.categories.map((cat: CategoryName) => {
                    const selected = filters.categories.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleCategory(cat)}
                        className={cn(
                          "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                          selected
                            ? "border-forest bg-forest text-white"
                            : "border-border bg-ivory-soft text-ink hover:border-border-strong"
                        )}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Payment Modes */}
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  Payment Mode
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {availableOptions.paymentModes.map((mode: PaymentMode) => {
                    const selected = filters.paymentModes.includes(mode);
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => togglePaymentMode(mode)}
                        className={cn(
                          "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                          selected
                            ? "border-forest bg-forest text-white"
                            : "border-border bg-ivory-soft text-ink hover:border-border-strong"
                        )}
                      >
                        {mode}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Products (Searchable Multi-select) */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    Product ({filters.products.length} selected)
                  </p>
                  {filters.products.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        filters.products.forEach((p) => toggleProduct(p))
                      }
                      className="text-[11px] text-terracotta hover:underline"
                    >
                      Clear products
                    </button>
                  )}
                </div>
                <div className="relative mb-2">
                  <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-ink-subtle" />
                  <input
                    type="text"
                    value={productQuery}
                    onChange={(e) => setProductQuery(e.target.value)}
                    placeholder="Filter product list..."
                    className="w-full rounded-lg border border-border bg-ivory-soft py-1.5 pl-8 pr-3 text-xs text-ink placeholder:text-ink-subtle focus:border-forest focus:outline-none"
                  />
                </div>
                <div className="max-h-40 space-y-1 overflow-y-auto rounded-lg border border-border bg-ivory-soft p-1.5">
                  {filteredProducts.length === 0 ? (
                    <p className="px-2 py-3 text-center text-xs text-ink-subtle">
                      No matching products
                    </p>
                  ) : (
                    filteredProducts.map((product) => {
                      const selected = filters.products.includes(product);
                      return (
                        <button
                          key={product}
                          type="button"
                          onClick={() => toggleProduct(product)}
                          className={cn(
                            "flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs transition-colors",
                            selected
                              ? "bg-forest/10 font-medium text-forest"
                              : "text-ink hover:bg-white"
                          )}
                        >
                          <span className="truncate pr-2">{product}</span>
                          {selected && (
                            <Check className="h-3.5 w-3.5 shrink-0 text-forest" />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ActiveFilterStrip() {
  const {
    filters,
    filteredRecords,
    allRecords,
    activeFilterCount,
    toggleRegion,
    toggleCategory,
    toggleProduct,
    togglePaymentMode,
    setDatePreset,
    clearAllFilters,
  } = useSalesData();

  const hasDimensionFilters =
    filters.regions.length > 0 ||
    filters.categories.length > 0 ||
    filters.products.length > 0 ||
    filters.paymentModes.length > 0;

  if (!hasDimensionFilters && filters.datePreset === "ytd_2026") {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      className="border-b border-border bg-ivory-soft px-4 py-2 sm:px-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
            Active:
          </span>

          {filters.datePreset !== "ytd_2026" && (
            <button
              type="button"
              onClick={() => setDatePreset("ytd_2026")}
              className="inline-flex items-center gap-1 rounded-full border border-border-strong bg-white px-2.5 py-0.5 text-[11px] font-medium text-ink transition-colors hover:border-terracotta"
            >
              <span>
                Period: {formatDisplayDate(filters.startDate)} –{" "}
                {formatDisplayDate(filters.endDate)}
              </span>
              <X className="h-3 w-3 text-ink-subtle" />
            </button>
          )}

          {filters.regions.map((r) => (
            <button
              key={`reg-${r}`}
              type="button"
              onClick={() => toggleRegion(r)}
              className="inline-flex items-center gap-1 rounded-full border border-forest/25 bg-sage-tint px-2.5 py-0.5 text-[11px] font-medium text-forest transition-colors hover:bg-terracotta-tint hover:text-terracotta"
            >
              <span>Region: {r}</span>
              <X className="h-3 w-3" />
            </button>
          ))}

          {filters.categories.map((c) => (
            <button
              key={`cat-${c}`}
              type="button"
              onClick={() => toggleCategory(c)}
              className="inline-flex items-center gap-1 rounded-full border border-forest/25 bg-sage-tint px-2.5 py-0.5 text-[11px] font-medium text-forest transition-colors hover:bg-terracotta-tint hover:text-terracotta"
            >
              <span>Category: {c}</span>
              <X className="h-3 w-3" />
            </button>
          ))}

          {filters.products.map((p) => (
            <button
              key={`prod-${p}`}
              type="button"
              onClick={() => toggleProduct(p)}
              className="inline-flex items-center gap-1 rounded-full border border-brass bg-brass-tint px-2.5 py-0.5 text-[11px] font-medium text-ink transition-colors hover:bg-terracotta-tint"
            >
              <span className="max-w-[180px] truncate">Product: {p}</span>
              <X className="h-3 w-3" />
            </button>
          ))}

          {filters.paymentModes.map((m) => (
            <button
              key={`pay-${m}`}
              type="button"
              onClick={() => togglePaymentMode(m)}
              className="inline-flex items-center gap-1 rounded-full border border-border-strong bg-white px-2.5 py-0.5 text-[11px] font-medium text-ink transition-colors hover:border-terracotta"
            >
              <span>Payment: {m}</span>
              <X className="h-3 w-3 text-ink-subtle" />
            </button>
          ))}

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="ml-1 text-[11px] font-semibold text-terracotta hover:underline"
            >
              Clear all filters
            </button>
          )}
        </div>

        <span className="text-[11px] text-ink-subtle tabular-nums">
          {filteredRecords.length.toLocaleString()} of{" "}
          {allRecords.length.toLocaleString()} line items
        </span>
      </div>
    </motion.div>
  );
}
