import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  calculateCategoryMetrics,
  calculateKpis,
  calculatePaymentMetrics,
  calculateProductMetrics,
  calculateRegionMetrics,
  filterRecords,
  generateBusinessInsights,
  getPresetDateRange,
  getPreviousPeriodContext,
} from "@/lib/analytics";
import { parseAndCleanSalesCsv } from "@/lib/cleaning";
import type { FilterState } from "@/types/sales";

describe("real data/sales_data.csv integration", () => {
  const csvPath = path.join(process.cwd(), "data", "sales_data.csv");
  const csvText = fs.readFileSync(csvPath, "utf8");
  const { records, report } = parseAndCleanSalesCsv(csvText);

  it("loads >= 5000 clean rows with zero dropped or duplicate records", () => {
    expect(report.validRows).toBeGreaterThanOrEqual(5000);
    expect(report.droppedRows).toBe(0);
    expect(report.duplicateLineItemsRemoved).toBe(0);
    expect(report.distinctOrders).toBeGreaterThan(4000);
  });

  it("computes consistent totals across KPIs, categories, regions, and payment modes", () => {
    const range = getPresetDateRange("ytd_2026", report.minDate, report.maxDate);
    const ytdFilters: FilterState = {
      datePreset: "ytd_2026",
      startDate: range.startDate,
      endDate: range.endDate,
      regions: [],
      categories: [],
      products: [],
      paymentModes: [],
    };

    const filtered = filterRecords(records, ytdFilters);
    const prev = getPreviousPeriodContext(records, ytdFilters, report.minDate);
    const kpis = calculateKpis(
      filtered,
      prev.previousRecords,
      prev.hasPreviousWindow,
      prev.previousPeriodLabel
    );

    expect(kpis.totalRevenue.hasComparison).toBe(true);
    expect(kpis.totalRevenue.current).toBeGreaterThan(1_000_000);

    const cats = calculateCategoryMetrics(filtered);
    const regs = calculateRegionMetrics(filtered);
    const pays = calculatePaymentMetrics(filtered);
    const prods = calculateProductMetrics(filtered);

    const catSum = cats.reduce((s, c) => s + c.revenue, 0);
    const regSum = regs.reduce((s, r) => s + r.revenue, 0);
    const paySum = pays.reduce((s, p) => s + p.revenue, 0);
    const prodSum = prods.reduce((s, p) => s + p.revenue, 0);

    expect(catSum).toBeCloseTo(kpis.totalRevenue.current, 0);
    expect(regSum).toBeCloseTo(kpis.totalRevenue.current, 0);
    expect(paySum).toBeCloseTo(kpis.totalRevenue.current, 0);
    expect(prodSum).toBeCloseTo(kpis.totalRevenue.current, 0);

    const insights = generateBusinessInsights(filtered, kpis);
    expect(insights.length).toBeGreaterThanOrEqual(7);
  });
});
