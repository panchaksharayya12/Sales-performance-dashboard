export type RegionName =
  | "Northeast"
  | "Southeast"
  | "Midwest"
  | "Southwest"
  | "West";

export type CategoryName =
  | "Workspace Furniture"
  | "Computing & Peripherals"
  | "Office Supplies & Paper"
  | "Storage & Networking";

export type PaymentMode =
  | "Corporate Card"
  | "ACH Bank Transfer"
  | "Digital Wallet"
  | "Net-30 Invoice";

export interface RawSalesRow {
  "Order ID": string;
  "Order Date": string;
  "Customer ID": string;
  "Customer Name": string;
  "Product Name": string;
  Category: string;
  Region: string;
  City: string;
  Quantity: string | number;
  "Unit Price": string | number;
  Sales: string | number;
  Discount: string | number;
  Profit: string | number;
  "Payment Mode": string;
}

export interface SalesRecord {
  orderId: string;
  orderDate: string; // YYYY-MM-DD
  yearMonth: string; // YYYY-MM
  customerId: string;
  customerName: string;
  productName: string;
  category: CategoryName;
  region: RegionName;
  city: string;
  quantity: number;
  unitPrice: number;
  sales: number;
  discount: number; // 0 to 1 decimal ratio (e.g. 0.15 = 15%)
  profit: number;
  paymentMode: PaymentMode;
}

export interface DataCleaningReport {
  totalRawRows: number;
  validRows: number;
  droppedRows: number;
  trimmedFields: number;
  normalizedCategories: number;
  duplicateLineItemsRemoved: number;
  minDate: string;
  maxDate: string;
  distinctOrders: number;
  distinctCustomers: number;
  distinctProducts: number;
  isSynthetic: true;
}

export type DatePreset =
  | "ytd_2026"
  | "last_30"
  | "last_90"
  | "last_6m"
  | "last_12m"
  | "full"
  | "custom";

export interface FilterState {
  datePreset: DatePreset;
  startDate: string;
  endDate: string;
  regions: RegionName[];
  categories: CategoryName[];
  products: string[];
  paymentModes: PaymentMode[];
}

export interface KpiComparison {
  current: number;
  previous: number | null;
  changePct: number | null;
  hasComparison: boolean;
}

export interface KpiSummary {
  totalRevenue: KpiComparison;
  totalProfit: KpiComparison;
  totalOrders: KpiComparison;
  totalQuantity: KpiComparison;
  profitMargin: KpiComparison; // percentage points (0-100)
  averageOrderValue: KpiComparison;
  averageSellingPrice: KpiComparison;
  rowCount: number;
  distinctCustomers: number;
  previousPeriodLabel: string | null;
}

export interface MonthlyPoint {
  yearMonth: string;
  label: string;
  revenue: number;
  profit: number;
  margin: number;
  orders: number;
  quantity: number;
  aov: number;
}

export interface CategoryMetric {
  category: CategoryName;
  revenue: number;
  profit: number;
  margin: number;
  orders: number;
  quantity: number;
  revenueShare: number;
}

export interface RegionMetric {
  region: RegionName;
  revenue: number;
  profit: number;
  margin: number;
  orders: number;
  quantity: number;
  aov: number;
  revenueShare: number;
  topCategory: CategoryName | null;
}

export interface CityMetric {
  city: string;
  region: RegionName;
  lat: number;
  lng: number;
  revenue: number;
  profit: number;
  margin: number;
  orders: number;
  quantity: number;
}

export interface ProductMetric {
  rank: number;
  productName: string;
  category: CategoryName;
  revenue: number;
  profit: number;
  margin: number;
  quantity: number;
  orders: number;
  avgUnitPrice: number;
  avgSellingPrice: number;
  avgDiscount: number;
}

export interface PaymentMetric {
  paymentMode: PaymentMode;
  revenue: number;
  profit: number;
  margin: number;
  orders: number;
  orderShare: number;
  revenueShare: number;
  aov: number;
}

export interface DiscountBucketMetric {
  label: string;
  orders: number;
  rows: number;
  revenue: number;
  profit: number;
  margin: number;
}

export type InsightCategory =
  | "Category Performance"
  | "Regional Performance"
  | "Product Leaders"
  | "Product Laggards"
  | "Temporal & Seasonality"
  | "Profitability & Pricing"
  | "Customer & Payment Patterns"
  | "Growth Opportunity";

export type InsightSeverity = "positive" | "warning" | "neutral";

export interface BusinessInsight {
  id: string;
  category: InsightCategory;
  severity: InsightSeverity;
  title: string;
  metricBadge: string;
  observation: string;
  recommendation: string;
  supportingFigures: Array<{ label: string; value: string }>;
}
