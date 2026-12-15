import {
  formatCompactCurrency,
  formatCurrency,
  formatDisplayDate,
  formatNumber,
  formatPercent,
  formatYearMonthLabel,
} from "@/lib/formatters";
import { CITY_COORDINATES } from "@/lib/geo";
import type {
  BusinessInsight,
  CategoryMetric,
  CategoryName,
  CityMetric,
  DatePreset,
  DiscountBucketMetric,
  FilterState,
  KpiComparison,
  KpiSummary,
  MonthlyPoint,
  PaymentMetric,
  PaymentMode,
  ProductMetric,
  RegionMetric,
  RegionName,
  SalesRecord,
} from "@/types/sales";

function addUtcDays(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

function diffUtcDays(startIso: string, endIso: string): number {
  const s = Date.parse(`${startIso}T00:00:00Z`);
  const e = Date.parse(`${endIso}T00:00:00Z`);
  if (Number.isNaN(s) || Number.isNaN(e)) return 0;
  return Math.max(0, Math.round((e - s) / 86_400_000));
}

export function getPresetDateRange(
  preset: DatePreset,
  minDate: string,
  maxDate: string
): { startDate: string; endDate: string } {
  if (!minDate || !maxDate) {
    return { startDate: "", endDate: "" };
  }
  const clampStart = (d: string) => (d < minDate ? minDate : d);
  switch (preset) {
    case "last_30":
      return {
        startDate: clampStart(addUtcDays(maxDate, -29)),
        endDate: maxDate,
      };
    case "last_90":
      return {
        startDate: clampStart(addUtcDays(maxDate, -89)),
        endDate: maxDate,
      };
    case "last_6m":
      return {
        startDate: clampStart(addUtcDays(maxDate, -182)),
        endDate: maxDate,
      };
    case "last_12m":
      return {
        startDate: clampStart(addUtcDays(maxDate, -364)),
        endDate: maxDate,
      };
    case "ytd_2026": {
      const yearStart = `${maxDate.slice(0, 4)}-01-01`;
      return {
        startDate: clampStart(yearStart),
        endDate: maxDate,
      };
    }
    case "full":
    default:
      return { startDate: minDate, endDate: maxDate };
  }
}

export function filterRecords(
  records: SalesRecord[],
  filters: Pick<
    FilterState,
    "startDate" | "endDate" | "regions" | "categories" | "products" | "paymentModes"
  >
): SalesRecord[] {
  const regionSet =
    filters.regions.length > 0 ? new Set(filters.regions) : null;
  const categorySet =
    filters.categories.length > 0 ? new Set(filters.categories) : null;
  const productSet =
    filters.products.length > 0 ? new Set(filters.products) : null;
  const paymentSet =
    filters.paymentModes.length > 0 ? new Set(filters.paymentModes) : null;

  return records.filter((r) => {
    if (filters.startDate && r.orderDate < filters.startDate) return false;
    if (filters.endDate && r.orderDate > filters.endDate) return false;
    if (regionSet && !regionSet.has(r.region)) return false;
    if (categorySet && !categorySet.has(r.category)) return false;
    if (productSet && !productSet.has(r.productName)) return false;
    if (paymentSet && !paymentSet.has(r.paymentMode)) return false;
    return true;
  });
}

export function getPreviousPeriodContext(
  allRecords: SalesRecord[],
  filters: FilterState,
  minDatasetDate: string
): {
  previousRecords: SalesRecord[];
  previousPeriodLabel: string | null;
  hasPreviousWindow: boolean;
} {
  if (
    filters.datePreset === "full" ||
    !filters.startDate ||
    !filters.endDate ||
    !minDatasetDate
  ) {
    return {
      previousRecords: [],
      previousPeriodLabel: null,
      hasPreviousWindow: false,
    };
  }

  const spanDays = diffUtcDays(filters.startDate, filters.endDate);
  const prevEnd = addUtcDays(filters.startDate, -1);
  const prevStart = addUtcDays(prevEnd, -spanDays);

  // Only provide comparison if at least the previous period overlaps available history
  if (prevEnd < minDatasetDate || prevStart < minDatasetDate) {
    // Allow full comparison if majority (>= 85%) of prior window exists in dataset
    const overlapStart = prevStart < minDatasetDate ? minDatasetDate : prevStart;
    const overlapDays = diffUtcDays(overlapStart, prevEnd);
    if (prevEnd < minDatasetDate || overlapDays < Math.max(7, spanDays * 0.85)) {
      return {
        previousRecords: [],
        previousPeriodLabel: null,
        hasPreviousWindow: false,
      };
    }
  }

  const previousRecords = filterRecords(allRecords, {
    startDate: prevStart,
    endDate: prevEnd,
    regions: filters.regions,
    categories: filters.categories,
    products: filters.products,
    paymentModes: filters.paymentModes,
  });

  if (previousRecords.length === 0) {
    return {
      previousRecords: [],
      previousPeriodLabel: null,
      hasPreviousWindow: false,
    };
  }

  return {
    previousRecords,
    previousPeriodLabel: `${formatDisplayDate(prevStart)} – ${formatDisplayDate(prevEnd)}`,
    hasPreviousWindow: true,
  };
}

function aggregatePrimitives(records: SalesRecord[]) {
  let revenue = 0;
  let profit = 0;
  let quantity = 0;
  const orders = new Set<string>();
  const customers = new Set<string>();

  for (const r of records) {
    revenue += r.sales;
    profit += r.profit;
    quantity += r.quantity;
    orders.add(r.orderId);
    customers.add(r.customerId);
  }

  const orderCount = orders.size;
  const margin = revenue > 0 ? (profit / revenue) * 100 : 0;
  const aov = orderCount > 0 ? revenue / orderCount : 0;
  const asp = quantity > 0 ? revenue / quantity : 0;

  return {
    revenue,
    profit,
    orderCount,
    quantity,
    margin,
    aov,
    asp,
    customerCount: customers.size,
  };
}

function buildComparison(
  current: number,
  previous: number | null,
  hasWindow: boolean,
  isPercentagePointDelta = false
): KpiComparison {
  if (!hasWindow || previous === null) {
    return {
      current,
      previous: null,
      changePct: null,
      hasComparison: false,
    };
  }

  if (isPercentagePointDelta) {
    return {
      current,
      previous,
      changePct: current - previous,
      hasComparison: true,
    };
  }

  if (previous === 0) {
    return {
      current,
      previous,
      changePct: null,
      hasComparison: false,
    };
  }

  return {
    current,
    previous,
    changePct: ((current - previous) / Math.abs(previous)) * 100,
    hasComparison: true,
  };
}

export function calculateKpis(
  records: SalesRecord[],
  previousRecords: SalesRecord[],
  hasPreviousWindow: boolean,
  previousPeriodLabel: string | null
): KpiSummary {
  const curr = aggregatePrimitives(records);
  const prev = hasPreviousWindow
    ? aggregatePrimitives(previousRecords)
    : null;

  return {
    totalRevenue: buildComparison(
      curr.revenue,
      prev?.revenue ?? null,
      hasPreviousWindow
    ),
    totalProfit: buildComparison(
      curr.profit,
      prev?.profit ?? null,
      hasPreviousWindow
    ),
    totalOrders: buildComparison(
      curr.orderCount,
      prev?.orderCount ?? null,
      hasPreviousWindow
    ),
    totalQuantity: buildComparison(
      curr.quantity,
      prev?.quantity ?? null,
      hasPreviousWindow
    ),
    profitMargin: buildComparison(
      curr.margin,
      prev?.margin ?? null,
      hasPreviousWindow,
      true
    ),
    averageOrderValue: buildComparison(
      curr.aov,
      prev?.aov ?? null,
      hasPreviousWindow
    ),
    averageSellingPrice: buildComparison(
      curr.asp,
      prev?.asp ?? null,
      hasPreviousWindow
    ),
    rowCount: records.length,
    distinctCustomers: curr.customerCount,
    previousPeriodLabel,
  };
}

export function calculateMonthlyTrend(records: SalesRecord[]): MonthlyPoint[] {
  const map = new Map<
    string,
    {
      revenue: number;
      profit: number;
      quantity: number;
      orders: Set<string>;
    }
  >();

  for (const r of records) {
    let bucket = map.get(r.yearMonth);
    if (!bucket) {
      bucket = {
        revenue: 0,
        profit: 0,
        quantity: 0,
        orders: new Set<string>(),
      };
      map.set(r.yearMonth, bucket);
    }
    bucket.revenue += r.sales;
    bucket.profit += r.profit;
    bucket.quantity += r.quantity;
    bucket.orders.add(r.orderId);
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([yearMonth, val]) => {
      const orderCount = val.orders.size;
      const margin = val.revenue > 0 ? (val.profit / val.revenue) * 100 : 0;
      const aov = orderCount > 0 ? val.revenue / orderCount : 0;
      return {
        yearMonth,
        label: formatYearMonthLabel(yearMonth),
        revenue: Number(val.revenue.toFixed(2)),
        profit: Number(val.profit.toFixed(2)),
        margin: Number(margin.toFixed(2)),
        orders: orderCount,
        quantity: val.quantity,
        aov: Number(aov.toFixed(2)),
      };
    });
}

export interface SparklineSeries {
  revenue: number[];
  profit: number[];
  orders: number[];
  quantity: number[];
  margin: number[];
}

export function calculateSparklineSeries(
  records: SalesRecord[],
  startDate: string,
  endDate: string
): SparklineSeries {
  if (records.length === 0) {
    return { revenue: [], profit: [], orders: [], quantity: [], margin: [] };
  }

  const spanDays =
    startDate && endDate ? diffUtcDays(startDate, endDate) : 365;

  // Group by day if <= 45 days, by week if <= 140 days, else by month
  const bucketKey = (orderDate: string): string => {
    if (spanDays <= 45) return orderDate;
    if (spanDays <= 140) {
      const [y, m, d] = orderDate.split("-").map(Number);
      const dt = new Date(Date.UTC(y, m - 1, d));
      const day = dt.getUTCDay();
      const diffToMonday = day === 0 ? -6 : 1 - day;
      dt.setUTCDate(dt.getUTCDate() + diffToMonday);
      return dt.toISOString().slice(0, 10);
    }
    return orderDate.slice(0, 7);
  };

  const buckets = new Map<
    string,
    { revenue: number; profit: number; quantity: number; orders: Set<string> }
  >();

  for (const r of records) {
    const key = bucketKey(r.orderDate);
    let entry = buckets.get(key);
    if (!entry) {
      entry = {
        revenue: 0,
        profit: 0,
        quantity: 0,
        orders: new Set<string>(),
      };
      buckets.set(key, entry);
    }
    entry.revenue += r.sales;
    entry.profit += r.profit;
    entry.quantity += r.quantity;
    entry.orders.add(r.orderId);
  }

  const sorted = Array.from(buckets.entries()).sort(([a], [b]) =>
    a.localeCompare(b)
  );

  return {
    revenue: sorted.map(([, v]) => Number(v.revenue.toFixed(2))),
    profit: sorted.map(([, v]) => Number(v.profit.toFixed(2))),
    orders: sorted.map(([, v]) => v.orders.size),
    quantity: sorted.map(([, v]) => v.quantity),
    margin: sorted.map(([, v]) =>
      v.revenue > 0 ? Number(((v.profit / v.revenue) * 100).toFixed(2)) : 0
    ),
  };
}

export function calculateCategoryMetrics(
  records: SalesRecord[]
): CategoryMetric[] {
  const map = new Map<
    CategoryName,
    { revenue: number; profit: number; quantity: number; orders: Set<string> }
  >();

  let totalRevenue = 0;
  for (const r of records) {
    totalRevenue += r.sales;
    let entry = map.get(r.category);
    if (!entry) {
      entry = {
        revenue: 0,
        profit: 0,
        quantity: 0,
        orders: new Set<string>(),
      };
      map.set(r.category, entry);
    }
    entry.revenue += r.sales;
    entry.profit += r.profit;
    entry.quantity += r.quantity;
    entry.orders.add(r.orderId);
  }

  return Array.from(map.entries())
    .map(([category, v]) => ({
      category,
      revenue: Number(v.revenue.toFixed(2)),
      profit: Number(v.profit.toFixed(2)),
      margin:
        v.revenue > 0 ? Number(((v.profit / v.revenue) * 100).toFixed(2)) : 0,
      orders: v.orders.size,
      quantity: v.quantity,
      revenueShare:
        totalRevenue > 0
          ? Number(((v.revenue / totalRevenue) * 100).toFixed(2))
          : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);
}

export function calculateRegionMetrics(
  records: SalesRecord[]
): RegionMetric[] {
  const map = new Map<
    RegionName,
    {
      revenue: number;
      profit: number;
      quantity: number;
      orders: Set<string>;
      catRevenue: Map<CategoryName, number>;
    }
  >();

  let totalRevenue = 0;
  for (const r of records) {
    totalRevenue += r.sales;
    let entry = map.get(r.region);
    if (!entry) {
      entry = {
        revenue: 0,
        profit: 0,
        quantity: 0,
        orders: new Set<string>(),
        catRevenue: new Map<CategoryName, number>(),
      };
      map.set(r.region, entry);
    }
    entry.revenue += r.sales;
    entry.profit += r.profit;
    entry.quantity += r.quantity;
    entry.orders.add(r.orderId);
    entry.catRevenue.set(
      r.category,
      (entry.catRevenue.get(r.category) ?? 0) + r.sales
    );
  }

  return Array.from(map.entries())
    .map(([region, v]) => {
      const orderCount = v.orders.size;
      let topCategory: CategoryName | null = null;
      let topCatRev = -1;
      for (const [cat, rev] of v.catRevenue.entries()) {
        if (rev > topCatRev) {
          topCatRev = rev;
          topCategory = cat;
        }
      }

      return {
        region,
        revenue: Number(v.revenue.toFixed(2)),
        profit: Number(v.profit.toFixed(2)),
        margin:
          v.revenue > 0
            ? Number(((v.profit / v.revenue) * 100).toFixed(2))
            : 0,
        orders: orderCount,
        quantity: v.quantity,
        aov: orderCount > 0 ? Number((v.revenue / orderCount).toFixed(2)) : 0,
        revenueShare:
          totalRevenue > 0
            ? Number(((v.revenue / totalRevenue) * 100).toFixed(2))
            : 0,
        topCategory,
      };
    })
    .sort((a, b) => b.revenue - a.revenue);
}

export function calculateCityMetrics(records: SalesRecord[]): CityMetric[] {
  const map = new Map<
    string,
    {
      region: RegionName;
      revenue: number;
      profit: number;
      quantity: number;
      orders: Set<string>;
    }
  >();

  for (const r of records) {
    let entry = map.get(r.city);
    if (!entry) {
      entry = {
        region: r.region,
        revenue: 0,
        profit: 0,
        quantity: 0,
        orders: new Set<string>(),
      };
      map.set(r.city, entry);
    }
    entry.revenue += r.sales;
    entry.profit += r.profit;
    entry.quantity += r.quantity;
    entry.orders.add(r.orderId);
  }

  return Array.from(map.entries())
    .map(([city, v]) => {
      const coord = CITY_COORDINATES[city];
      return {
        city,
        region: coord?.region ?? v.region,
        lat: coord?.lat ?? 0,
        lng: coord?.lng ?? 0,
        revenue: Number(v.revenue.toFixed(2)),
        profit: Number(v.profit.toFixed(2)),
        margin:
          v.revenue > 0
            ? Number(((v.profit / v.revenue) * 100).toFixed(2))
            : 0,
        orders: v.orders.size,
        quantity: v.quantity,
      };
    })
    .sort((a, b) => b.revenue - a.revenue);
}

export function calculateProductMetrics(
  records: SalesRecord[]
): ProductMetric[] {
  const map = new Map<
    string,
    {
      category: CategoryName;
      revenue: number;
      profit: number;
      quantity: number;
      orders: Set<string>;
      unitPriceSum: number;
      discountSum: number;
      rowCount: number;
    }
  >();

  for (const r of records) {
    let entry = map.get(r.productName);
    if (!entry) {
      entry = {
        category: r.category,
        revenue: 0,
        profit: 0,
        quantity: 0,
        orders: new Set<string>(),
        unitPriceSum: 0,
        discountSum: 0,
        rowCount: 0,
      };
      map.set(r.productName, entry);
    }
    entry.revenue += r.sales;
    entry.profit += r.profit;
    entry.quantity += r.quantity;
    entry.orders.add(r.orderId);
    entry.unitPriceSum += r.unitPrice;
    entry.discountSum += r.discount;
    entry.rowCount += 1;
  }

  const sorted = Array.from(map.entries())
    .map(([productName, v]) => ({
      rank: 0,
      productName,
      category: v.category,
      revenue: Number(v.revenue.toFixed(2)),
      profit: Number(v.profit.toFixed(2)),
      margin:
        v.revenue > 0 ? Number(((v.profit / v.revenue) * 100).toFixed(2)) : 0,
      quantity: v.quantity,
      orders: v.orders.size,
      avgUnitPrice:
        v.rowCount > 0 ? Number((v.unitPriceSum / v.rowCount).toFixed(2)) : 0,
      avgSellingPrice:
        v.quantity > 0 ? Number((v.revenue / v.quantity).toFixed(2)) : 0,
      avgDiscount:
        v.rowCount > 0
          ? Number(((v.discountSum / v.rowCount) * 100).toFixed(2))
          : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  return sorted.map((item, idx) => ({ ...item, rank: idx + 1 }));
}

export function getTopProducts(
  productMetrics: ProductMetric[],
  limit = 10
): ProductMetric[] {
  return productMetrics.slice(0, limit);
}

export function getBottomProducts(
  productMetrics: ProductMetric[],
  limit = 10
): ProductMetric[] {
  return [...productMetrics]
    .sort((a, b) => a.profit - b.profit || a.revenue - b.revenue)
    .slice(0, limit);
}

export function calculatePaymentMetrics(
  records: SalesRecord[]
): PaymentMetric[] {
  const map = new Map<
    PaymentMode,
    { revenue: number; profit: number; orders: Set<string> }
  >();

  let totalRevenue = 0;
  const totalOrdersSet = new Set<string>();

  for (const r of records) {
    totalRevenue += r.sales;
    totalOrdersSet.add(r.orderId);
    let entry = map.get(r.paymentMode);
    if (!entry) {
      entry = { revenue: 0, profit: 0, orders: new Set<string>() };
      map.set(r.paymentMode, entry);
    }
    entry.revenue += r.sales;
    entry.profit += r.profit;
    entry.orders.add(r.orderId);
  }

  const totalOrders = totalOrdersSet.size;

  return Array.from(map.entries())
    .map(([paymentMode, v]) => {
      const orderCount = v.orders.size;
      return {
        paymentMode,
        revenue: Number(v.revenue.toFixed(2)),
        profit: Number(v.profit.toFixed(2)),
        margin:
          v.revenue > 0
            ? Number(((v.profit / v.revenue) * 100).toFixed(2))
            : 0,
        orders: orderCount,
        orderShare:
          totalOrders > 0
            ? Number(((orderCount / totalOrders) * 100).toFixed(2))
            : 0,
        revenueShare:
          totalRevenue > 0
            ? Number(((v.revenue / totalRevenue) * 100).toFixed(2))
            : 0,
        aov: orderCount > 0 ? Number((v.revenue / orderCount).toFixed(2)) : 0,
      };
    })
    .sort((a, b) => b.revenue - a.revenue);
}

export function calculateDiscountImpact(
  records: SalesRecord[]
): DiscountBucketMetric[] {
  const buckets = new Map<
    string,
    {
      rows: number;
      orders: Set<string>;
      revenue: number;
      profit: number;
    }
  >([
    ["0% (Full Price)", { rows: 0, orders: new Set(), revenue: 0, profit: 0 }],
    ["5% – 10%", { rows: 0, orders: new Set(), revenue: 0, profit: 0 }],
    ["15% – 25%", { rows: 0, orders: new Set(), revenue: 0, profit: 0 }],
  ]);

  for (const r of records) {
    const key =
      r.discount === 0
        ? "0% (Full Price)"
        : r.discount <= 0.105
          ? "5% – 10%"
          : "15% – 25%";
    const b = buckets.get(key)!;
    b.rows += 1;
    b.orders.add(r.orderId);
    b.revenue += r.sales;
    b.profit += r.profit;
  }

  return Array.from(buckets.entries()).map(([label, b]) => ({
    label,
    rows: b.rows,
    orders: b.orders.size,
    revenue: Number(b.revenue.toFixed(2)),
    profit: Number(b.profit.toFixed(2)),
    margin:
      b.revenue > 0 ? Number(((b.profit / b.revenue) * 100).toFixed(2)) : 0,
  }));
}

/**
 * Generates strictly data-driven Business Insights from live filtered records.
 * Every statement separates the empirical observation from the strategic recommendation.
 */
export function generateBusinessInsights(
  records: SalesRecord[],
  kpis: KpiSummary
): BusinessInsight[] {
  if (records.length === 0) return [];

  const categories = calculateCategoryMetrics(records);
  const regions = calculateRegionMetrics(records);
  const products = calculateProductMetrics(records);
  const months = calculateMonthlyTrend(records);
  const payments = calculatePaymentMetrics(records);
  const discounts = calculateDiscountImpact(records);

  const insights: BusinessInsight[] = [];

  // 1. Highest Revenue vs Highest Margin Category
  if (categories.length > 0) {
    const topRevCat = categories[0];
    const topMarginCat = [...categories].sort((a, b) => b.margin - a.margin)[0];
    const sameCat = topRevCat.category === topMarginCat.category;

    insights.push({
      id: "cat-leader",
      category: "Category Performance",
      severity: "positive",
      title: `${topRevCat.category} Drives ${formatPercent(topRevCat.revenueShare)} of Revenue`,
      metricBadge: formatCompactCurrency(topRevCat.revenue),
      observation: sameCat
        ? `${topRevCat.category} leads both top-line sales at ${formatCurrency(topRevCat.revenue)} (${formatPercent(topRevCat.revenueShare)} share) and profitability with ${formatCurrency(topRevCat.profit)} profit at a ${formatPercent(topRevCat.margin)} margin across ${formatNumber(topRevCat.orders)} orders.`
        : `${topRevCat.category} is the highest-revenue category at ${formatCurrency(topRevCat.revenue)} (${formatPercent(topRevCat.revenueShare)} share, ${formatPercent(topRevCat.margin)} margin), whereas ${topMarginCat.category} yields the strongest gross profitability margin at ${formatPercent(topMarginCat.margin)} (${formatCurrency(topMarginCat.profit)} profit).`,
      recommendation: sameCat
        ? `Prioritize inventory availability and bundle promotions anchored on ${topRevCat.category} to protect both revenue scale and margin health.`
        : `Pair high-traffic ${topRevCat.category} transactions with cross-sell attachments from ${topMarginCat.category} to lift blended portfolio margin above ${formatPercent(kpis.profitMargin.current)}.`,
      supportingFigures: [
        { label: "Top Revenue", value: formatCurrency(topRevCat.revenue) },
        { label: "Category Share", value: formatPercent(topRevCat.revenueShare) },
        {
          label: sameCat ? "Category Margin" : `${topMarginCat.category} Margin`,
          value: formatPercent(topMarginCat.margin),
        },
      ],
    });
  }

  // 2. Best-Performing Region & Margin Comparison
  if (regions.length > 0) {
    const topRegion = regions[0];
    const lowestRegion = regions[regions.length - 1];
    const highestMarginRegion = [...regions].sort(
      (a, b) => b.margin - a.margin
    )[0];

    insights.push({
      id: "region-leader",
      category: "Regional Performance",
      severity: regions.length > 1 && topRegion.margin < highestMarginRegion.margin - 2 ? "neutral" : "positive",
      title: `${topRegion.region} Leads Regional Sales Volume`,
      metricBadge: `${formatPercent(topRegion.revenueShare)} share`,
      observation:
        regions.length === 1
          ? `${topRegion.region} recorded ${formatCurrency(topRegion.revenue)} in revenue and ${formatCurrency(topRegion.profit)} in profit (${formatPercent(topRegion.margin)} margin) across ${formatNumber(topRegion.orders)} orders.`
          : `${topRegion.region} generated the highest regional revenue at ${formatCurrency(topRegion.revenue)} (${formatPercent(topRegion.revenueShare)} share, AOV ${formatCurrency(topRegion.aov, 2)}), outperforming ${lowestRegion.region} (${formatCurrency(lowestRegion.revenue)}) by ${formatCurrency(topRegion.revenue - lowestRegion.revenue)}. ${highestMarginRegion.region} achieved the highest regional margin at ${formatPercent(highestMarginRegion.margin)}.`,
      recommendation:
        regions.length === 1
          ? `Monitor city-level order density within ${topRegion.region} and replicate top-category demand drivers across satellite accounts.`
          : `Audit freight and promotional discounting in ${lowestRegion.region} (${formatPercent(lowestRegion.margin)} margin) while expanding enterprise outreach around ${topRegion.region}'s leading category (${topRegion.topCategory ?? "core catalog"}).`,
      supportingFigures: [
        { label: `${topRegion.region} Revenue`, value: formatCurrency(topRegion.revenue) },
        { label: `${topRegion.region} AOV`, value: formatCurrency(topRegion.aov, 2) },
        ...(regions.length > 1
          ? [
              {
                label: `${lowestRegion.region} Revenue`,
                value: formatCurrency(lowestRegion.revenue),
              },
            ]
          : []),
      ],
    });
  }

  // 3. Top-Selling Product (Revenue & Units)
  if (products.length > 0) {
    const topByRev = products[0];
    const topByUnits = [...products].sort((a, b) => b.quantity - a.quantity)[0];

    insights.push({
      id: "product-leader",
      category: "Product Leaders",
      severity: "positive",
      title: `${topByRev.productName} Leads Product Revenue`,
      metricBadge: formatCompactCurrency(topByRev.revenue),
      observation: `${topByRev.productName} (${topByRev.category}) generated ${formatCurrency(topByRev.revenue)} in revenue and ${formatCurrency(topByRev.profit)} in profit (${formatPercent(topByRev.margin)} margin) on ${formatNumber(topByRev.quantity)} units.${topByUnits.productName !== topByRev.productName ? ` By unit velocity, ${topByUnits.productName} ranked #1 with ${formatNumber(topByUnits.quantity)} units sold.` : ""}`,
      recommendation: `Maintain safety stock thresholds for ${topByRev.productName} ahead of peak quarters and feature ${topByUnits.productName} as an entry-point SKU for multi-item orders.`,
      supportingFigures: [
        { label: "Product Revenue", value: formatCurrency(topByRev.revenue) },
        { label: "Product Profit", value: formatCurrency(topByRev.profit) },
        { label: "Avg Discount", value: formatPercent(topByRev.avgDiscount) },
      ],
    });
  }

  // 4. Lowest-Performing Product (Profit & Margin)
  if (products.length > 1) {
    const lowestProfit = [...products].sort(
      (a, b) => a.profit - b.profit || a.margin - b.margin
    )[0];
    const lowestMargin = [...products].sort((a, b) => a.margin - b.margin)[0];
    const targetSku =
      lowestMargin.margin < 15 ? lowestMargin : lowestProfit;

    insights.push({
      id: "product-laggard",
      category: "Product Laggards",
      severity: "warning",
      title: `${targetSku.productName} Shows Weakest Profitability`,
      metricBadge: `${formatPercent(targetSku.margin)} margin`,
      observation: `${targetSku.productName} (${targetSku.category}) produced ${formatCurrency(targetSku.profit)} profit on ${formatCurrency(targetSku.revenue)} revenue—a ${formatPercent(targetSku.margin)} margin with an average discount of ${formatPercent(targetSku.avgDiscount)} across ${formatNumber(targetSku.quantity)} units.`,
      recommendation: `Review vendor unit costs and cap promotional discounts on ${targetSku.productName}, or reposition it as a margin-protected add-on within hardware/furniture bundles.`,
      supportingFigures: [
        { label: "Net Profit", value: formatCurrency(targetSku.profit) },
        { label: "Net Margin", value: formatPercent(targetSku.margin) },
        { label: "Avg Discount", value: formatPercent(targetSku.avgDiscount) },
      ],
    });
  }

  // 5. Strongest & Weakest Sales Months
  if (months.length >= 2) {
    const peakMonth = [...months].sort((a, b) => b.revenue - a.revenue)[0];
    const lowMonth = [...months].sort((a, b) => a.revenue - b.revenue)[0];
    const spreadPct =
      lowMonth.revenue > 0
        ? ((peakMonth.revenue - lowMonth.revenue) / lowMonth.revenue) * 100
        : 0;

    insights.push({
      id: "month-seasonality",
      category: "Temporal & Seasonality",
      severity: "neutral",
      title: `Peak Demand Reached in ${peakMonth.label}`,
      metricBadge: `+${formatPercent(spreadPct, 0)} vs trough`,
      observation: `${peakMonth.label} was the strongest revenue month at ${formatCurrency(peakMonth.revenue)} (${formatNumber(peakMonth.orders)} orders, ${formatCurrency(peakMonth.profit)} profit), exceeding the lowest month (${lowMonth.label}: ${formatCurrency(lowMonth.revenue)}) by ${formatCurrency(peakMonth.revenue - lowMonth.revenue)} (+${formatPercent(spreadPct)}).`,
      recommendation: `Front-load inventory procurement 45 days before ${peakMonth.label.split(" ")[0]} peaks and introduce targeted customer retention offers during ${lowMonth.label.split(" ")[0]} troughs.`,
      supportingFigures: [
        { label: `${peakMonth.label} Rev`, value: formatCurrency(peakMonth.revenue) },
        { label: `${lowMonth.label} Rev`, value: formatCurrency(lowMonth.revenue) },
        { label: `${peakMonth.label} Orders`, value: formatNumber(peakMonth.orders) },
      ],
    });
  }

  // 6. Profitability & Discount Impact Observation
  const fullPrice = discounts.find((d) => d.label === "0% (Full Price)");
  const highDisc = discounts.find((d) => d.label === "15% – 25%");
  if (fullPrice && highDisc && fullPrice.rows > 0 && highDisc.rows > 0) {
    const marginDrop = fullPrice.margin - highDisc.margin;
    insights.push({
      id: "discount-impact",
      category: "Profitability & Pricing",
      severity: marginDrop > 10 ? "warning" : "neutral",
      title: `Heavy Discounts Compress Margin by ${marginDrop.toFixed(1)} pts`,
      metricBadge: `${formatPercent(highDisc.margin)} vs ${formatPercent(fullPrice.margin)}`,
      observation: `Full-price line items (0% discount, ${formatNumber(fullPrice.rows)} items) realized a ${formatPercent(fullPrice.margin)} profit margin on ${formatCurrency(fullPrice.revenue)} revenue, whereas heavily discounted items (15%–25%, ${formatNumber(highDisc.rows)} items) fell to a ${formatPercent(highDisc.margin)} margin on ${formatCurrency(highDisc.revenue)}.`,
      recommendation: `Replace flat 15%–25% markdowns with tiered volume thresholds so discounts require minimum basket quantities that preserve gross margin dollars.`,
      supportingFigures: [
        { label: "0% Disc Margin", value: formatPercent(fullPrice.margin) },
        { label: "15%–25% Margin", value: formatPercent(highDisc.margin) },
        { label: "Discounted Rev", value: formatCurrency(highDisc.revenue) },
      ],
    });
  }

  // 7. Payment Mode & Order Value Pattern
  if (payments.length >= 2) {
    const highestAovPay = [...payments].sort((a, b) => b.aov - a.aov)[0];
    const mostFrequentPay = [...payments].sort(
      (a, b) => b.orders - a.orders
    )[0];

    insights.push({
      id: "payment-pattern",
      category: "Customer & Payment Patterns",
      severity: "positive",
      title: `${highestAovPay.paymentMode} Yields Highest Order Value`,
      metricBadge: `${formatCurrency(highestAovPay.aov, 0)} AOV`,
      observation: `${mostFrequentPay.paymentMode} handles the largest transaction volume (${formatNumber(mostFrequentPay.orders)} orders, ${formatPercent(mostFrequentPay.orderShare)} share), while ${highestAovPay.paymentMode} records the highest Average Order Value at ${formatCurrency(highestAovPay.aov, 2)} compared to the overall AOV of ${formatCurrency(kpis.averageOrderValue.current, 2)}.`,
      recommendation: `Streamline automated onboarding and credit verification for ${highestAovPay.paymentMode} buyers to encourage larger multi-line procurement baskets.`,
      supportingFigures: [
        { label: `${highestAovPay.paymentMode} AOV`, value: formatCurrency(highestAovPay.aov, 2) },
        { label: "Overall AOV", value: formatCurrency(kpis.averageOrderValue.current, 2) },
        { label: `${mostFrequentPay.paymentMode} Share`, value: formatPercent(mostFrequentPay.orderShare) },
      ],
    });
  }

  // 8. Period Growth or Opportunity Observation
  if (
    kpis.totalRevenue.hasComparison &&
    kpis.totalRevenue.changePct !== null &&
    kpis.previousPeriodLabel
  ) {
    const revDelta = kpis.totalRevenue.changePct;
    const marginDelta = kpis.profitMargin.changePct ?? 0;
    insights.push({
      id: "growth-opportunity",
      category: "Growth Opportunity",
      severity: revDelta >= 0 && marginDelta >= -0.5 ? "positive" : "warning",
      title:
        revDelta >= 0
          ? `Revenue Expanded ${formatPercent(revDelta)} vs Prior Period`
          : `Revenue Contracted ${formatPercent(Math.abs(revDelta))} vs Prior Period`,
      metricBadge: `${revDelta >= 0 ? "+" : ""}${revDelta.toFixed(1)}%`,
      observation: `Compared to the preceding window (${kpis.previousPeriodLabel}), total revenue shifted from ${formatCurrency(kpis.totalRevenue.previous ?? 0)} to ${formatCurrency(kpis.totalRevenue.current)} (${revDelta >= 0 ? "+" : ""}${revDelta.toFixed(1)}%), while profit margin moved by ${marginDelta >= 0 ? "+" : ""}${marginDelta.toFixed(1)} percentage points to ${formatPercent(kpis.profitMargin.current)}.`,
      recommendation:
        revDelta >= 0
          ? `Sustain momentum by focusing account expansion on repeat B2B buyers (${formatNumber(kpis.distinctCustomers)} active accounts) while holding margin discipline above ${formatPercent(kpis.profitMargin.current)}.`
          : `Investigate order frequency decline in lagging regions and run targeted reactivation campaigns across existing high-value customer accounts.`,
      supportingFigures: [
        { label: "Current Revenue", value: formatCurrency(kpis.totalRevenue.current) },
        { label: "Prior Revenue", value: formatCurrency(kpis.totalRevenue.previous ?? 0) },
        { label: "Active Customers", value: formatNumber(kpis.distinctCustomers) },
      ],
    });
  } else if (categories.length >= 2) {
    const avgShare = 100 / categories.length;
    const underPenetrated = categories[categories.length - 1];
    insights.push({
      id: "portfolio-opportunity",
      category: "Growth Opportunity",
      severity: "neutral",
      title: `Expansion Headroom in ${underPenetrated.category}`,
      metricBadge: `${formatPercent(underPenetrated.revenueShare)} share`,
      observation: `${underPenetrated.category} currently accounts for ${formatPercent(underPenetrated.revenueShare)} of revenue (${formatCurrency(underPenetrated.revenue)}) across ${formatNumber(underPenetrated.orders)} orders—well below an equal ${formatPercent(avgShare)} category mix—while maintaining a ${formatPercent(underPenetrated.margin)} margin.`,
      recommendation: `Test attach-rate incentives for ${underPenetrated.category} alongside flagship workstation orders to diversify revenue concentration.`,
      supportingFigures: [
        { label: "Category Rev", value: formatCurrency(underPenetrated.revenue) },
        { label: "Category Margin", value: formatPercent(underPenetrated.margin) },
        { label: "Orders", value: formatNumber(underPenetrated.orders) },
      ],
    });
  }

  return insights;
}
