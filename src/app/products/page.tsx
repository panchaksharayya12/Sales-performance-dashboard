"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpDown,
  Filter,
  Search,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";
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
import { TopProductsChart } from "@/charts/TopProductsChart";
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
import type { ProductMetric } from "@/types/sales";

type SortKey =
  | "rank"
  | "productName"
  | "revenue"
  | "profit"
  | "margin"
  | "quantity"
  | "orders"
  | "avgDiscount";

export default function ProductPerformancePage() {
  const {
    isLoading,
    error,
    reloadData,
    filteredRecords,
    productMetrics,
    top10Products,
    bottom10Products,
    filters,
    toggleProduct,
  } = useSalesData();

  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"all" | "top10" | "bottom10">("all");
  const [sortKey, setSortKey] = useState<SortKey>("revenue");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [selectedProduct, setSelectedProduct] = useState<ProductMetric | null>(
    null
  );

  useEffect(() => {
    if (!selectedProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProduct(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProduct]);

  const displayedProducts = useMemo(() => {
    let base =
      viewMode === "top10"
        ? top10Products
        : viewMode === "bottom10"
          ? bottom10Products
          : productMetrics;

    const q = search.trim().toLowerCase();
    if (q) {
      base = base.filter(
        (p) =>
          p.productName.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    return [...base].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === "string" && typeof bv === "string") {
        return sortDir === "asc"
          ? av.localeCompare(bv)
          : bv.localeCompare(av);
      }
      return sortDir === "asc"
        ? Number(av) - Number(bv)
        : Number(bv) - Number(av);
    });
  }, [
    viewMode,
    top10Products,
    bottom10Products,
    productMetrics,
    search,
    sortKey,
    sortDir,
  ]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "productName" || key === "rank" ? "asc" : "desc");
    }
  };

  if (isLoading) return <DashboardSkeleton />;
  if (error) return <ErrorDataState message={error} onRetry={reloadData} />;
  if (filteredRecords.length === 0) {
    return <EmptyFilterState contextLabel="product performance" />;
  }

  const topSku = productMetrics[0];
  const lowSku = bottom10Products[0];
  const totalUnits = productMetrics.reduce((s, p) => s + p.quantity, 0);

  return (
    <div className="space-y-6">
      {/* Product Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
            Active SKUs
          </p>
          <p className="mt-1 text-2xl font-semibold text-ink tabular-nums">
            {productMetrics.length}
          </p>
          <p className="mt-1 text-xs text-ink-muted tabular-nums">
            {formatNumber(totalUnits)} total units sold
          </p>
        </div>

        <div className="rounded-xl border border-border bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
            #1 Top Revenue SKU
          </p>
          <p className="mt-1 text-sm font-semibold leading-snug text-forest">
            {topSku?.productName}
          </p>
          <p className="mt-1 text-xs text-ink-muted tabular-nums">
            {topSku ? formatCurrency(topSku.revenue) : "—"} (
            {topSku ? formatPercent(topSku.margin) : "—"} margin)
          </p>
        </div>

        <div className="rounded-xl border border-border bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
            Lowest Profit SKU
          </p>
          <p className="mt-1 text-sm font-semibold leading-snug text-terracotta">
            {lowSku?.productName}
          </p>
          <p className="mt-1 text-xs text-ink-muted tabular-nums">
            {lowSku ? formatCurrency(lowSku.profit) : "—"} profit (
            {lowSku ? formatPercent(lowSku.margin) : "—"} margin)
          </p>
        </div>

        <div className="rounded-xl border border-border bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
            Avg Units per SKU
          </p>
          <p className="mt-1 text-2xl font-semibold text-ink tabular-nums">
            {productMetrics.length > 0
              ? formatNumber(Math.round(totalUnits / productMetrics.length))
              : "0"}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Across active catalog selection
          </p>
        </div>
      </div>

      {/* Top 10 vs Lowest 10 Visual Comparison */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <TopProductsChart data={top10Products} height={340} index={0} />

        <ChartCard
          title="Lowest 10 Performing Products (by Profit)"
          subtitle="Products ranked ascending by net realized profit"
          index={1}
        >
          <SafeChartContainer height={340}>
            <BarChart
              data={bottom10Products.map((p) => ({
                ...p,
                shortName:
                  p.productName.length > 26
                    ? `${p.productName.slice(0, 25)}…`
                    : p.productName,
              }))}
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
                tickFormatter={(v) => formatCurrency(Number(v), 0)}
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
                          label: "Net Profit",
                          value: formatCurrency(p.profit),
                          color: p.margin < 15 ? "#D8784B" : "#D9B878",
                        },
                        {
                          label: "Revenue",
                          value: formatCurrency(p.revenue),
                        },
                        {
                          label: "Margin",
                          value: formatPercent(p.margin),
                        },
                        {
                          label: "Avg Discount",
                          value: formatPercent(p.avgDiscount),
                        },
                      ]}
                    />
                  );
                }}
              />
              <Bar dataKey="profit" radius={[0, 4, 4, 0]} barSize={19} isAnimationActive={false}>
                {bottom10Products.map((entry) => (
                  <Cell
                    key={entry.productName}
                    fill={entry.margin < 18 ? "#D8784B" : "#D9B878"}
                  />
                ))}
              </Bar>
            </BarChart>
          </SafeChartContainer>
        </ChartCard>
      </div>

      {/* Product Performance Matrix Table */}
      <section className="rounded-xl border border-border bg-white p-4 shadow-[0_1px_2px_rgba(36,40,36,0.04)] sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-lg font-semibold text-ink">
              Product Performance Matrix
            </h2>
            <p className="text-xs text-ink-subtle">
              Click column headers to sort, or click any row to inspect SKU
              metrics
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-border bg-ivory-soft p-0.5">
              {(
                [
                  { id: "all", label: "All SKUs" },
                  { id: "top10", label: "Top 10" },
                  { id: "bottom10", label: "Bottom 10" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                    viewMode === tab.id
                      ? "bg-forest text-white"
                      : "text-ink-muted hover:text-ink"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-ink-subtle" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products or category..."
                aria-label="Search products"
                className="w-56 rounded-lg border border-border bg-ivory-soft py-1.5 pl-8 pr-3 text-xs text-ink placeholder:text-ink-subtle focus:border-forest focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                <th className="py-3 pr-3">
                  <button
                    type="button"
                    onClick={() => toggleSort("rank")}
                    className="inline-flex items-center gap-1 hover:text-ink"
                  >
                    Rank <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3">
                  <button
                    type="button"
                    onClick={() => toggleSort("productName")}
                    className="inline-flex items-center gap-1 hover:text-ink"
                  >
                    Product <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3">Category</th>
                <th className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort("revenue")}
                    className="inline-flex items-center justify-end gap-1 hover:text-ink"
                  >
                    Revenue <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort("profit")}
                    className="inline-flex items-center justify-end gap-1 hover:text-ink"
                  >
                    Profit <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort("margin")}
                    className="inline-flex items-center justify-end gap-1 hover:text-ink"
                  >
                    Margin <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort("quantity")}
                    className="inline-flex items-center justify-end gap-1 hover:text-ink"
                  >
                    Units <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort("orders")}
                    className="inline-flex items-center justify-end gap-1 hover:text-ink"
                  >
                    Orders <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="pl-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort("avgDiscount")}
                    className="inline-flex items-center justify-end gap-1 hover:text-ink"
                  >
                    Avg Disc <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-muted">
              {displayedProducts.map((p) => {
                const isIsolated = filters.products.includes(p.productName);
                return (
                  <tr
                    key={p.productName}
                    onClick={() => setSelectedProduct(p)}
                    className={cn(
                      "cursor-pointer transition-colors hover:bg-ivory-soft/75",
                      isIsolated && "bg-brass-tint/35"
                    )}
                  >
                    <td className="py-3 pr-3 font-mono text-xs text-ink-muted tabular-nums">
                      #{p.rank}
                    </td>
                    <td className="px-3 py-3 font-medium text-ink">
                      {p.productName}
                    </td>
                    <td className="px-3 py-3">
                      <span className="inline-flex rounded-md border border-border bg-ivory-soft px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                        {p.category}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right font-semibold text-ink tabular-nums">
                      {formatCurrency(p.revenue)}
                    </td>
                    <td
                      className={cn(
                        "px-3 py-3 text-right font-medium tabular-nums",
                        p.profit >= 0 ? "text-ink" : "text-terracotta"
                      )}
                    >
                      {formatCurrency(p.profit)}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                          p.margin >= 28
                            ? "bg-sage-tint text-[#43644B]"
                            : p.margin >= 18
                              ? "bg-brass-tint text-[#7A5E21]"
                              : "bg-terracotta-tint text-[#B35227]"
                        )}
                      >
                        {p.margin >= 28 ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : p.margin < 18 ? (
                          <TrendingDown className="h-3 w-3" />
                        ) : null}
                        {formatPercent(p.margin)}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right text-ink-muted tabular-nums">
                      {formatNumber(p.quantity)}
                    </td>
                    <td className="px-3 py-3 text-right text-ink-muted tabular-nums">
                      {formatNumber(p.orders)}
                    </td>
                    <td className="pl-3 py-3 text-right text-ink-subtle tabular-nums">
                      {formatPercent(p.avgDiscount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {displayedProducts.length === 0 && (
            <p className="py-10 text-center text-sm text-ink-muted">
              No products match &ldquo;{search}&rdquo;.
            </p>
          )}
        </div>
      </section>

      {/* Product Detail Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProduct(null)}
              className="fixed inset-0 z-50 bg-ink/40"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.18 }}
              role="dialog"
              aria-modal="true"
              aria-label={`Product details for ${selectedProduct.productName}`}
              className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3 border-b border-ivory-muted pb-3">
                <div>
                  <span className="font-mono text-xs text-ink-subtle">
                    Rank #{selectedProduct.rank} • {selectedProduct.category}
                  </span>
                  <h3 className="mt-0.5 font-serif text-xl font-semibold text-ink">
                    {selectedProduct.productName}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  aria-label="Close modal"
                  className="rounded-md p-1 text-ink-subtle hover:bg-ivory-soft hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg bg-ivory-soft p-3">
                  <dt className="text-[11px] uppercase tracking-wider text-ink-subtle">
                    Revenue
                  </dt>
                  <dd className="mt-1 text-lg font-semibold text-ink tabular-nums">
                    {formatCurrency(selectedProduct.revenue)}
                  </dd>
                </div>
                <div className="rounded-lg bg-ivory-soft p-3">
                  <dt className="text-[11px] uppercase tracking-wider text-ink-subtle">
                    Net Profit
                  </dt>
                  <dd className="mt-1 text-lg font-semibold text-ink tabular-nums">
                    {formatCurrency(selectedProduct.profit)}
                  </dd>
                </div>
                <div className="rounded-lg bg-ivory-soft p-3">
                  <dt className="text-[11px] uppercase tracking-wider text-ink-subtle">
                    Profit Margin
                  </dt>
                  <dd className="mt-1 text-base font-semibold text-ink tabular-nums">
                    {formatPercent(selectedProduct.margin)}
                  </dd>
                </div>
                <div className="rounded-lg bg-ivory-soft p-3">
                  <dt className="text-[11px] uppercase tracking-wider text-ink-subtle">
                    Units Sold / Orders
                  </dt>
                  <dd className="mt-1 text-base font-semibold text-ink tabular-nums">
                    {formatNumber(selectedProduct.quantity)} /{" "}
                    {formatNumber(selectedProduct.orders)}
                  </dd>
                </div>
                <div className="rounded-lg bg-ivory-soft p-3">
                  <dt className="text-[11px] uppercase tracking-wider text-ink-subtle">
                    Avg List / Selling Price
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-ink tabular-nums">
                    {formatCurrency(selectedProduct.avgUnitPrice, 2)} →{" "}
                    {formatCurrency(selectedProduct.avgSellingPrice, 2)}
                  </dd>
                </div>
                <div className="rounded-lg bg-ivory-soft p-3">
                  <dt className="text-[11px] uppercase tracking-wider text-ink-subtle">
                    Average Discount
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-ink tabular-nums">
                    {formatPercent(selectedProduct.avgDiscount)}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="rounded-lg border border-border px-3.5 py-2 text-xs font-medium text-ink hover:bg-ivory-soft"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleProduct(selectedProduct.productName);
                    setSelectedProduct(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-forest px-3.5 py-2 text-xs font-medium text-white hover:bg-forest-hover"
                >
                  <Filter className="h-3.5 w-3.5" />
                  {filters.products.includes(selectedProduct.productName)
                    ? "Remove SKU Filter"
                    : "Filter Dashboard to SKU"}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
