"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Search,
  X,
} from "lucide-react";
import {
  DashboardSkeleton,
  EmptyFilterState,
  ErrorDataState,
} from "@/components/DashboardStates";
import { useSalesData } from "@/data/SalesDataContext";
import { cn } from "@/lib/cn";
import {
  exportSalesCsv,
  formatCurrency,
  formatDisplayDate,
  formatNumber,
  formatPercent,
} from "@/lib/formatters";
import type { SalesRecord } from "@/types/sales";

type SortColumn =
  | "orderDate"
  | "orderId"
  | "customerName"
  | "productName"
  | "quantity"
  | "sales"
  | "profit";

export default function OrdersExplorerPage() {
  const {
    isLoading,
    error,
    reloadData,
    filteredRecords,
    allRecords,
  } = useSalesData();

  const [search, setSearch] = useState("");
  const [sortColumn, setSortColumn] = useState<SortColumn>("orderDate");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const searchedRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    const base = !q
      ? filteredRecords
      : filteredRecords.filter(
          (r) =>
            r.orderId.toLowerCase().includes(q) ||
            r.customerName.toLowerCase().includes(q) ||
            r.customerId.toLowerCase().includes(q) ||
            r.productName.toLowerCase().includes(q) ||
            r.city.toLowerCase().includes(q) ||
            r.category.toLowerCase().includes(q)
        );

    return [...base].sort((a, b) => {
      const av = a[sortColumn];
      const bv = b[sortColumn];
      if (typeof av === "string" && typeof bv === "string") {
        return sortDir === "asc"
          ? av.localeCompare(bv)
          : bv.localeCompare(av);
      }
      return sortDir === "asc"
        ? Number(av) - Number(bv)
        : Number(bv) - Number(av);
    });
  }, [filteredRecords, search, sortColumn, sortDir]);

  useEffect(() => {
    setPage(1);
  }, [search, filteredRecords, pageSize]);

  useEffect(() => {
    if (!selectedOrderId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedOrderId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedOrderId]);

  const totalPages = Math.max(1, Math.ceil(searchedRecords.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const pageRows = useMemo(() => {
    const startIdx = (safePage - 1) * pageSize;
    return searchedRecords.slice(startIdx, startIdx + pageSize);
  }, [searchedRecords, safePage, pageSize]);

  const distinctMatchedOrders = useMemo(
    () => new Set(searchedRecords.map((r) => r.orderId)).size,
    [searchedRecords]
  );

  const inspectedOrderLines = useMemo<SalesRecord[]>(() => {
    if (!selectedOrderId) return [];
    return allRecords.filter((r) => r.orderId === selectedOrderId);
  }, [allRecords, selectedOrderId]);

  const handleSort = (col: SortColumn) => {
    if (sortColumn === col) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortColumn(col);
      setSortDir(
        col === "customerName" || col === "productName" ? "asc" : "desc"
      );
    }
  };

  if (isLoading) return <DashboardSkeleton />;
  if (error) return <ErrorDataState message={error} onRetry={reloadData} />;
  if (filteredRecords.length === 0) {
    return <EmptyFilterState contextLabel="orders" />;
  }

  return (
    <div className="space-y-5">
      {/* Explorer Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-white p-4 shadow-[0_1px_2px_rgba(36,40,36,0.04)]">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[240px] flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-subtle" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Order ID, Customer, Product, or City..."
              aria-label="Search orders table"
              className="w-full rounded-lg border border-border bg-ivory-soft py-2 pl-9 pr-8 text-xs text-ink placeholder:text-ink-subtle focus:border-forest focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-2 text-ink-subtle hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <p className="text-xs text-ink-muted tabular-nums">
            <span className="font-semibold text-ink">
              {formatNumber(searchedRecords.length)}
            </span>{" "}
            line items across{" "}
            <span className="font-semibold text-ink">
              {formatNumber(distinctMatchedOrders)}
            </span>{" "}
            orders
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs text-ink-muted">
            <span>Rows</span>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              aria-label="Rows per page"
              className="rounded-lg border border-border bg-ivory-soft px-2 py-1.5 text-xs font-medium text-ink focus:border-forest focus:outline-none"
            >
              {[15, 25, 50, 100].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            disabled={searchedRecords.length === 0}
            onClick={() => exportSalesCsv(searchedRecords)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-forest px-3.5 py-2 text-xs font-medium text-white transition-all hover:bg-forest-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV ({formatNumber(searchedRecords.length)})
          </button>
        </div>
      </div>

      {/* Ledger Data Table */}
      <section className="overflow-hidden rounded-xl border border-border bg-white shadow-[0_1px_2px_rgba(36,40,36,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-border bg-ivory-soft/70 text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                <th className="sticky left-0 z-10 bg-ivory-soft/95 py-3 pl-4 pr-3">
                  <button
                    type="button"
                    onClick={() => handleSort("orderId")}
                    className="inline-flex items-center gap-1 hover:text-ink"
                  >
                    Order ID <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort("orderDate")}
                    className="inline-flex items-center gap-1 hover:text-ink"
                  >
                    Date <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort("customerName")}
                    className="inline-flex items-center gap-1 hover:text-ink"
                  >
                    Customer <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort("productName")}
                    className="inline-flex items-center gap-1 hover:text-ink"
                  >
                    Product <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3">Category</th>
                <th className="px-3 py-3">Region</th>
                <th className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("quantity")}
                    className="inline-flex items-center justify-end gap-1 hover:text-ink"
                  >
                    Qty <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("sales")}
                    className="inline-flex items-center justify-end gap-1 hover:text-ink"
                  >
                    Sales <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("profit")}
                    className="inline-flex items-center justify-end gap-1 hover:text-ink"
                  >
                    Profit <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="pl-3 pr-4 py-3">Payment Mode</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-muted">
              {pageRows.map((row) => (
                <tr
                  key={`${row.orderId}-${row.productName}`}
                  onClick={() => setSelectedOrderId(row.orderId)}
                  className="cursor-pointer transition-colors hover:bg-ivory-soft/70"
                >
                  <td className="sticky left-0 whitespace-nowrap bg-white/95 py-2.5 pl-4 pr-3 font-mono text-xs font-medium text-forest tabular-nums">
                    {row.orderId}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-xs text-ink-muted tabular-nums">
                    {formatDisplayDate(row.orderDate)}
                  </td>
                  <td className="px-3 py-2.5 font-medium text-ink">
                    {row.customerName}
                  </td>
                  <td className="max-w-[230px] truncate px-3 py-2.5 text-ink">
                    {row.productName}
                  </td>
                  <td className="px-3 py-2.5 text-xs text-ink-muted">
                    {row.category}
                  </td>
                  <td className="px-3 py-2.5 text-xs text-ink-muted">
                    {row.region}
                  </td>
                  <td className="px-3 py-2.5 text-right text-ink-muted tabular-nums">
                    {row.quantity}
                  </td>
                  <td className="px-3 py-2.5 text-right font-semibold text-ink tabular-nums">
                    {formatCurrency(row.sales, 2)}
                  </td>
                  <td
                    className={cn(
                      "px-3 py-2.5 text-right font-medium tabular-nums",
                      row.profit >= 0 ? "text-sage" : "text-terracotta"
                    )}
                  >
                    {formatCurrency(row.profit, 2)}
                  </td>
                  <td className="whitespace-nowrap pl-3 pr-4 py-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-ivory-soft px-2 py-0.5 text-[11px] font-medium text-ink">
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          row.paymentMode === "Corporate Card"
                            ? "bg-forest"
                            : row.paymentMode === "ACH Bank Transfer"
                              ? "bg-sage"
                              : row.paymentMode === "Digital Wallet"
                                ? "bg-brass"
                                : "bg-terracotta"
                        )}
                      />
                      {row.paymentMode}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {pageRows.length === 0 && (
            <div className="py-12 text-center text-sm text-ink-muted">
              No orders match your search query &ldquo;{search}&rdquo;.
            </div>
          )}
        </div>

        {/* Pagination Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-ivory-soft/50 px-4 py-3 text-xs">
          <p className="text-ink-muted tabular-nums">
            Page{" "}
            <span className="font-semibold text-ink">{safePage}</span> of{" "}
            <span className="font-semibold text-ink">{totalPages}</span>
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage(1)}
              className="rounded-md border border-border bg-white px-2.5 py-1 font-medium text-ink transition-colors hover:bg-ivory-soft disabled:cursor-not-allowed disabled:opacity-45"
            >
              First
            </button>
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
              className="inline-flex items-center gap-1 rounded-md border border-border bg-white px-2.5 py-1 font-medium text-ink transition-colors hover:bg-ivory-soft disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Next page"
              className="inline-flex items-center gap-1 rounded-md border border-border bg-white px-2.5 py-1 font-medium text-ink transition-colors hover:bg-ivory-soft disabled:cursor-not-allowed disabled:opacity-45"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage(totalPages)}
              className="rounded-md border border-border bg-white px-2.5 py-1 font-medium text-ink transition-colors hover:bg-ivory-soft disabled:cursor-not-allowed disabled:opacity-45"
            >
              Last
            </button>
          </div>
        </div>
      </section>

      {/* Order Inspector Modal */}
      <AnimatePresence>
        {selectedOrderId && inspectedOrderLines.length > 0 && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedOrderId(null)}
              className="fixed inset-0 z-50 bg-ink/40"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.18 }}
              role="dialog"
              aria-modal="true"
              aria-label={`Order breakdown for ${selectedOrderId}`}
              className="fixed left-1/2 top-1/2 z-50 w-[94vw] max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between border-b border-ivory-muted pb-3">
                <div>
                  <span className="font-mono text-xs font-semibold text-forest">
                    {selectedOrderId}
                  </span>
                  <h3 className="mt-0.5 font-serif text-xl font-semibold text-ink">
                    {inspectedOrderLines[0].customerName}
                  </h3>
                  <p className="text-xs text-ink-muted">
                    {inspectedOrderLines[0].customerId} •{" "}
                    {inspectedOrderLines[0].city},{" "}
                    {inspectedOrderLines[0].region} •{" "}
                    {formatDisplayDate(inspectedOrderLines[0].orderDate)} •{" "}
                    {inspectedOrderLines[0].paymentMode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrderId(null)}
                  aria-label="Close order details"
                  className="rounded-md p-1 text-ink-subtle hover:bg-ivory-soft hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 max-h-72 overflow-y-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-border text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
                      <th className="py-2 pr-3">Product</th>
                      <th className="px-2 py-2 text-right">Qty</th>
                      <th className="px-2 py-2 text-right">Unit Price</th>
                      <th className="px-2 py-2 text-right">Disc</th>
                      <th className="px-2 py-2 text-right">Sales</th>
                      <th className="pl-2 py-2 text-right">Profit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ivory-muted">
                    {inspectedOrderLines.map((line) => (
                      <tr key={line.productName}>
                        <td className="py-2.5 pr-3 font-medium text-ink">
                          {line.productName}
                          <span className="block text-[10px] text-ink-subtle">
                            {line.category}
                          </span>
                        </td>
                        <td className="px-2 py-2.5 text-right tabular-nums">
                          {line.quantity}
                        </td>
                        <td className="px-2 py-2.5 text-right tabular-nums">
                          {formatCurrency(line.unitPrice, 2)}
                        </td>
                        <td className="px-2 py-2.5 text-right tabular-nums">
                          {formatPercent(line.discount * 100, 0)}
                        </td>
                        <td className="px-2 py-2.5 text-right font-semibold tabular-nums">
                          {formatCurrency(line.sales, 2)}
                        </td>
                        <td
                          className={cn(
                            "pl-2 py-2.5 text-right font-medium tabular-nums",
                            line.profit >= 0 ? "text-sage" : "text-terracotta"
                          )}
                        >
                          {formatCurrency(line.profit, 2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-ivory-muted pt-3 text-xs">
                <div className="flex gap-5 tabular-nums">
                  <span>
                    Order Total:{" "}
                    <strong className="text-ink">
                      {formatCurrency(
                        inspectedOrderLines.reduce((s, l) => s + l.sales, 0),
                        2
                      )}
                    </strong>
                  </span>
                  <span>
                    Total Profit:{" "}
                    <strong className="text-sage">
                      {formatCurrency(
                        inspectedOrderLines.reduce((s, l) => s + l.profit, 0),
                        2
                      )}
                    </strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrderId(null)}
                  className="rounded-lg bg-forest px-3.5 py-1.5 font-medium text-white hover:bg-forest-hover"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
