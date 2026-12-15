"use client";

import React from "react";
import {
  CheckCircle2,
  Database,
  Download,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import {
  DashboardSkeleton,
  ErrorDataState,
} from "@/components/DashboardStates";
import { useSalesData } from "@/data/SalesDataContext";
import { exportSalesCsv, formatNumber } from "@/lib/formatters";

const PALETTE_TOKENS = [
  { name: "Warm Ivory", hex: "#F4F0E7", role: "Primary application canvas" },
  { name: "Soft White", hex: "#FFFFFF", role: "Cards, tables, and elevated surfaces" },
  { name: "Deep Forest", hex: "#24372D", role: "Brand identity, navigation, primary bars" },
  { name: "Sage Green", hex: "#668B70", role: "Positive metrics, profit & healthy margin" },
  { name: "Terracotta", hex: "#D8784B", role: "Margin alerts & negative variance" },
  { name: "Muted Brass", hex: "#D9B878", role: "Controlled editorial accents" },
  { name: "Dark Ink", hex: "#242824", role: "High-contrast body and tabular numerals" },
];

const KPI_FORMULAS = [
  {
    name: "Total Revenue",
    formula: "Sum(Sales)",
    notes: "Net revenue after line-item discounts across active filter scope",
  },
  {
    name: "Total Profit",
    formula: "Sum(Profit)",
    notes: "Net profit realized after product unit cost & fulfillment variance",
  },
  {
    name: "Total Orders",
    formula: "CountDistinct(Order ID)",
    notes: "Unique order identifiers (supports multi-line baskets accurately)",
  },
  {
    name: "Total Quantity (Units Sold)",
    formula: "Sum(Quantity)",
    notes: "Aggregate physical units across all matched order line items",
  },
  {
    name: "Profit Margin",
    formula: "(Total Profit / Total Revenue) × 100",
    notes: "Safely defaults to 0.0% when Total Revenue equals zero",
  },
  {
    name: "Average Order Value (AOV)",
    formula: "Total Revenue / Total Orders",
    notes: "Average net sales value per distinct order ID",
  },
  {
    name: "Average Selling Price (ASP)",
    formula: "Total Revenue / Total Quantity",
    notes: "Realized revenue per unit sold after discounts",
  },
];

export default function SettingsAboutPage() {
  const {
    isLoading,
    error,
    reloadData,
    cleaningReport,
    filteredRecords,
    allRecords,
  } = useSalesData();

  if (isLoading) return <DashboardSkeleton />;
  if (error) return <ErrorDataState message={error} onRetry={reloadData} />;

  return (
    <div className="space-y-6">
      {/* Synthetic Dataset Disclosure & Quick Actions */}
      <section className="rounded-xl border border-border bg-white p-6 shadow-[0_1px_2px_rgba(36,40,36,0.04)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-brass-tint px-3 py-1 text-xs font-semibold text-[#7A5E21]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Synthetic Data Disclosure
            </div>
            <h2 className="mt-3 font-serif text-2xl font-semibold text-ink">
              About TerraLedger — Sales Intelligence Platform
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              TerraLedger is a portfolio-grade Sales Performance Analytics
              platform designed around an Editorial Business Intelligence
              aesthetic. All customer names, order identifiers, regional sales
              volumes, and financial metrics are generated from a deterministic
              synthetic dataset stored at{" "}
              <code className="rounded bg-ivory-soft px-1.5 py-0.5 font-mono text-xs text-forest">
                data/sales_data.csv
              </code>
              . No proprietary company data or external paid APIs are used.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void reloadData()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-ivory-soft px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-border-strong"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Re-parse CSV Dataset
            </button>
            <button
              type="button"
              onClick={() => exportSalesCsv(allRecords, "terraledger-full-dataset")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-forest px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-forest-hover"
            >
              <Download className="h-3.5 w-3.5" />
              Download Full CSV ({formatNumber(allRecords.length)})
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Live Data Cleaning & Validation Audit */}
        <section className="rounded-xl border border-border bg-white p-5 shadow-[0_1px_2px_rgba(36,40,36,0.04)] lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-ivory-muted pb-3">
            <Database className="h-4 w-4 text-forest" />
            <h3 className="font-serif text-lg font-semibold text-ink">
              Data Cleaning & Ingestion Audit
            </h3>
          </div>

          {cleaningReport && (
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-ink-muted">Raw CSV Rows Read</dt>
                <dd className="font-semibold text-ink tabular-nums">
                  {formatNumber(cleaningReport.totalRawRows)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink-muted">Validated Clean Records</dt>
                <dd className="inline-flex items-center gap-1.5 font-semibold text-sage tabular-nums">
                  <CheckCircle2 className="h-4 w-4" />
                  {formatNumber(cleaningReport.validRows)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink-muted">Dropped Invalid Rows</dt>
                <dd className="font-medium text-ink tabular-nums">
                  {formatNumber(cleaningReport.droppedRows)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink-muted">Duplicates Removed</dt>
                <dd className="font-medium text-ink tabular-nums">
                  {formatNumber(cleaningReport.duplicateLineItemsRemoved)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-ivory-muted pt-2.5">
                <dt className="text-ink-muted">Distinct Orders</dt>
                <dd className="font-semibold text-ink tabular-nums">
                  {formatNumber(cleaningReport.distinctOrders)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink-muted">Distinct Customers</dt>
                <dd className="font-semibold text-ink tabular-nums">
                  {formatNumber(cleaningReport.distinctCustomers)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink-muted">Active SKUs</dt>
                <dd className="font-semibold text-ink tabular-nums">
                  {formatNumber(cleaningReport.distinctProducts)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink-muted">Date Coverage</dt>
                <dd className="font-mono text-xs text-ink tabular-nums">
                  {cleaningReport.minDate} → {cleaningReport.maxDate}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink-muted">Current Active Filter Rows</dt>
                <dd className="font-semibold text-forest tabular-nums">
                  {formatNumber(filteredRecords.length)}
                </dd>
              </div>
            </dl>
          )}
        </section>

        {/* KPI Calculation Reference */}
        <section className="rounded-xl border border-border bg-white p-5 shadow-[0_1px_2px_rgba(36,40,36,0.04)] lg:col-span-7">
          <div className="border-b border-ivory-muted pb-3">
            <h3 className="font-serif text-lg font-semibold text-ink">
              Unified Calculation Layer Formulas
            </h3>
            <p className="text-xs text-ink-subtle">
              Shared pure calculation logic powering every KPI, chart, and
              insight
            </p>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
                  <th className="py-2 pr-3">Metric</th>
                  <th className="px-3 py-2">Formula</th>
                  <th className="pl-3 py-2">Business Rule</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-muted">
                {KPI_FORMULAS.map((item) => (
                  <tr key={item.name}>
                    <td className="py-2.5 pr-3 font-semibold text-ink">
                      {item.name}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-forest">
                      {item.formula}
                    </td>
                    <td className="pl-3 py-2.5 text-ink-muted">{item.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Design Tokens & Shortcuts */}
      <section className="rounded-xl border border-border bg-white p-5 shadow-[0_1px_2px_rgba(36,40,36,0.04)]">
        <h3 className="font-serif text-lg font-semibold text-ink">
          TerraLedger Color & Design System
        </h3>
        <p className="mt-0.5 text-xs text-ink-subtle">
          Semantic editorial palette engineered for financial clarity and zero
          template noise
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PALETTE_TOKENS.map((tok) => (
            <div
              key={tok.name}
              className="flex items-center gap-3 rounded-lg border border-ivory-muted bg-ivory-soft/40 p-3"
            >
              <span
                className="h-9 w-9 shrink-0 rounded-lg border border-border"
                style={{ backgroundColor: tok.hex }}
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-ink">{tok.name}</p>
                <p className="font-mono text-[11px] text-forest">{tok.hex}</p>
                <p className="truncate text-[11px] text-ink-subtle">
                  {tok.role}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap gap-4 border-t border-ivory-muted pt-4 text-xs text-ink-muted">
          <span>
            Keyboard shortcut:{" "}
            <kbd className="rounded border border-border bg-ivory-soft px-1.5 py-0.5 font-mono text-[11px] text-ink">
              [
            </kbd>{" "}
            toggles sidebar width
          </span>
          <span>
            Keyboard shortcut:{" "}
            <kbd className="rounded border border-border bg-ivory-soft px-1.5 py-0.5 font-mono text-[11px] text-ink">
              Esc
            </kbd>{" "}
            closes open popovers and inspection modals
          </span>
        </div>
      </section>
    </div>
  );
}
