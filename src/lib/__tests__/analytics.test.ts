import { describe, expect, it } from "vitest";
import {
  calculateCategoryMetrics,
  calculateDiscountImpact,
  calculateKpis,
  calculateMonthlyTrend,
  calculatePaymentMetrics,
  calculateProductMetrics,
  calculateRegionMetrics,
  filterRecords,
  generateBusinessInsights,
  getBottomProducts,
  getPreviousPeriodContext,
  getTopProducts,
} from "@/lib/analytics";
import { parseAndCleanSalesCsv } from "@/lib/cleaning";
import type { FilterState, SalesRecord } from "@/types/sales";

const SAMPLE_CSV = [
  "Order ID,Order Date,Customer ID,Customer Name,Product Name,Category,Region,City,Quantity,Unit Price,Sales,Discount,Profit,Payment Mode",
  " TL-2026-00001 ,2026-01-10,CUST-1001,Elena Vance,Sit-Stand Bamboo Desk Pro,workspace furniture,Northeast,New York,2,749.00,1498.00,0.00,548.00,Corporate Card",
  "TL-2026-00001,2026-01-10,CUST-1001,Elena Vance,Milled Brass Rollerball Pen,Office Supplies & Paper,Northeast,New York,3,64.00,192.00,0.00,102.00,Corporate Card",
  "TL-2026-00001,2026-01-10,CUST-1001,Elena Vance,Milled Brass Rollerball Pen,Office Supplies & Paper,Northeast,New York,3,64.00,192.00,0.00,102.00,Corporate Card",
  "TL-2026-00002,2026-02-14,CUST-1002,Marcus Mercer,Compact Conference Webcam 4K,Computing & Peripherals,West,Seattle,4,145.00,464.00,0.20,-32.00,Net-30 Invoice",
  "TL-2025-00099,2025-02-15,CUST-1003,Priya Patel,ErgoMesh Executive Chair,Workspace Furniture,West,San Francisco,1,520.00,520.00,0.00,188.00,ACH Bank Transfer",
  "BAD-ROW,invalid-date,CUST-9999,Bad Row,Broken Item,Unknown,West,Seattle,-1,10,10,0,5,Corporate Card",
].join("\n");

describe("parseAndCleanSalesCsv", () => {
  it("trims whitespace, normalizes categories, deduplicates line items, and drops invalid rows", () => {
    const { records, report } = parseAndCleanSalesCsv(SAMPLE_CSV);
    expect(report.totalRawRows).toBe(6);
    expect(report.validRows).toBe(4);
    expect(report.droppedRows).toBe(1);
    expect(report.duplicateLineItemsRemoved).toBe(1);
    expect(report.trimmedFields).toBe(1);
    expect(report.normalizedCategories).toBe(1);
    expect(report.distinctOrders).toBe(3);
    expect(records[0].category).toBe("Workspace Furniture");
    expect(records[0].orderId).toBe("TL-2026-00001");
  });
});

describe("analytics calculation layer", () => {
  const { records } = parseAndCleanSalesCsv(SAMPLE_CSV);

  const ytdFilter: FilterState = {
    datePreset: "ytd_2026",
    startDate: "2026-01-01",
    endDate: "2026-12-15",
    regions: [],
    categories: [],
    products: [],
    paymentModes: [],
  };

  it("computes distinct order count, revenue, profit, margin, AOV, and ASP accurately", () => {
    const current = filterRecords(records, ytdFilter);
    expect(current.length).toBe(3); // 3 valid line items in 2026 across 2 distinct orders

    const prevCtx = getPreviousPeriodContext(records, ytdFilter, "2025-01-01");
    const kpis = calculateKpis(
      current,
      prevCtx.previousRecords,
      prevCtx.hasPreviousWindow,
      prevCtx.previousPeriodLabel
    );

    // Revenue = 1498 + 192 + 464 = 2154
    expect(kpis.totalRevenue.current).toBeCloseTo(2154, 2);
    // Profit = 548 + 102 - 32 = 618
    expect(kpis.totalProfit.current).toBeCloseTo(618, 2);
    // Distinct orders = 2 (TL-2026-00001 and TL-2026-00002)
    expect(kpis.totalOrders.current).toBe(2);
    // Quantity = 2 + 3 + 4 = 9
    expect(kpis.totalQuantity.current).toBe(9);
    // Margin = (618 / 2154) * 100
    expect(kpis.profitMargin.current).toBeCloseTo((618 / 2154) * 100, 2);
    // AOV = 2154 / 2 = 1077
    expect(kpis.averageOrderValue.current).toBeCloseTo(1077, 2);
    // ASP = 2154 / 9 = 239.333...
    expect(kpis.averageSellingPrice.current).toBeCloseTo(2154 / 9, 2);

    // Comparison against 2025 record (Revenue 520)
    expect(kpis.totalRevenue.hasComparison).toBe(true);
    expect(kpis.totalRevenue.previous).toBeCloseTo(520, 2);
  });

  it("handles empty results safely without NaN or Infinity", () => {
    const empty: SalesRecord[] = [];
    const kpis = calculateKpis(empty, [], false, null);
    expect(kpis.totalRevenue.current).toBe(0);
    expect(kpis.totalProfit.current).toBe(0);
    expect(kpis.totalOrders.current).toBe(0);
    expect(kpis.profitMargin.current).toBe(0);
    expect(kpis.averageOrderValue.current).toBe(0);
    expect(kpis.averageSellingPrice.current).toBe(0);
    expect(generateBusinessInsights(empty, kpis)).toEqual([]);
  });

  it("aggregates category, region, product, payment, monthly, and discount metrics consistently", () => {
    const current = filterRecords(records, ytdFilter);
    const categories = calculateCategoryMetrics(current);
    const regions = calculateRegionMetrics(current);
    const products = calculateProductMetrics(current);
    const payments = calculatePaymentMetrics(current);
    const months = calculateMonthlyTrend(current);
    const discounts = calculateDiscountImpact(current);

    expect(categories[0].category).toBe("Workspace Furniture");
    expect(regions[0].region).toBe("Northeast");
    expect(getTopProducts(products, 2)[0].productName).toBe(
      "Sit-Stand Bamboo Desk Pro"
    );
    expect(getBottomProducts(products, 1)[0].productName).toBe(
      "Compact Conference Webcam 4K"
    );
    expect(payments.reduce((s, p) => s + p.orders, 0)).toBe(2);
    expect(months.map((m) => m.yearMonth)).toEqual(["2026-01", "2026-02"]);
    expect(discounts.find((d) => d.label === "15% – 25%")?.margin).toBeLessThan(0);

    const kpis = calculateKpis(current, [], false, null);
    const insights = generateBusinessInsights(current, kpis);
    expect(insights.length).toBeGreaterThanOrEqual(4);
    expect(insights.every((i) => i.observation.length > 10 && i.recommendation.length > 10)).toBe(true);
  });
});
