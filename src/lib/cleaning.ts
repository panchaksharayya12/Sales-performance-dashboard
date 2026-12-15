import Papa from "papaparse";
import type {
  CategoryName,
  DataCleaningReport,
  PaymentMode,
  RawSalesRow,
  RegionName,
  SalesRecord,
} from "@/types/sales";

const VALID_CATEGORIES = new Map<string, CategoryName>([
  ["workspace furniture", "Workspace Furniture"],
  ["computing & peripherals", "Computing & Peripherals"],
  ["office supplies & paper", "Office Supplies & Paper"],
  ["storage & networking", "Storage & Networking"],
]);

const VALID_REGIONS = new Map<string, RegionName>([
  ["northeast", "Northeast"],
  ["southeast", "Southeast"],
  ["midwest", "Midwest"],
  ["southwest", "Southwest"],
  ["west", "West"],
]);

const VALID_PAYMENT_MODES = new Map<string, PaymentMode>([
  ["corporate card", "Corporate Card"],
  ["ach bank transfer", "ACH Bank Transfer"],
  ["digital wallet", "Digital Wallet"],
  ["net-30 invoice", "Net-30 Invoice"],
]);

function parseNumeric(val: string | number | undefined): number {
  if (typeof val === "number") return val;
  if (typeof val !== "string") return Number.NaN;
  const cleaned = val.replace(/[$,\s]/g, "");
  if (!cleaned) return Number.NaN;
  return Number(cleaned);
}

function normalizeDate(val: string | undefined): string | null {
  if (!val) return null;
  const trimmed = val.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const parsed = Date.parse(`${trimmed}T00:00:00Z`);
    return Number.isNaN(parsed) ? null : trimmed;
  }
  const timestamp = Date.parse(trimmed);
  if (Number.isNaN(timestamp)) return null;
  const dt = new Date(timestamp);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Parses and cleans raw CSV sales data using PapaParse.
 * Enforces schema validation, trims whitespace, normalizes categorical strings,
 * verifies numeric integrity, and removes duplicate (Order ID, Product Name) line items.
 */
export function parseAndCleanSalesCsv(csvText: string): {
  records: SalesRecord[];
  report: DataCleaningReport;
} {
  const parsed = Papa.parse<RawSalesRow>(csvText, {
    header: true,
    skipEmptyLines: true,
  });

  const rawRows = parsed.data;
  const records: SalesRecord[] = [];
  const seenKeys = new Set<string>();

  let droppedRows = 0;
  let trimmedFields = 0;
  let normalizedCategories = 0;
  let duplicateLineItemsRemoved = 0;

  let minDate = "9999-99-99";
  let maxDate = "0000-00-00";
  const distinctOrders = new Set<string>();
  const distinctCustomers = new Set<string>();
  const distinctProducts = new Set<string>();

  for (const row of rawRows) {
    const rawOrderId = String(row["Order ID"] ?? "");
    const rawCustomerId = String(row["Customer ID"] ?? "");
    const rawCustomerName = String(row["Customer Name"] ?? "");
    const rawProductName = String(row["Product Name"] ?? "");
    const rawCategory = String(row.Category ?? "");
    const rawRegion = String(row.Region ?? "");
    const rawCity = String(row.City ?? "");
    const rawPaymentMode = String(row["Payment Mode"] ?? "");

    const orderId = rawOrderId.trim();
    const customerId = rawCustomerId.trim();
    const customerName = rawCustomerName.trim();
    const productName = rawProductName.trim();
    const city = rawCity.trim();

    if (
      orderId !== rawOrderId ||
      customerId !== rawCustomerId ||
      customerName !== rawCustomerName ||
      productName !== rawProductName ||
      city !== rawCity
    ) {
      trimmedFields++;
    }

    const orderDate = normalizeDate(String(row["Order Date"] ?? ""));
    const category = VALID_CATEGORIES.get(rawCategory.trim().toLowerCase());
    const region = VALID_REGIONS.get(rawRegion.trim().toLowerCase());
    const paymentMode = VALID_PAYMENT_MODES.get(
      rawPaymentMode.trim().toLowerCase()
    );

    if (category && category !== rawCategory) {
      normalizedCategories++;
    }

    const quantity = parseNumeric(row.Quantity);
    const unitPrice = parseNumeric(row["Unit Price"]);
    const sales = parseNumeric(row.Sales);
    const discount = parseNumeric(row.Discount);
    const profit = parseNumeric(row.Profit);

    if (
      !orderId ||
      !orderDate ||
      !customerId ||
      !customerName ||
      !productName ||
      !category ||
      !region ||
      !city ||
      !paymentMode ||
      !Number.isFinite(quantity) ||
      quantity <= 0 ||
      !Number.isFinite(unitPrice) ||
      unitPrice <= 0 ||
      !Number.isFinite(sales) ||
      sales < 0 ||
      !Number.isFinite(discount) ||
      discount < 0 ||
      discount >= 1 ||
      !Number.isFinite(profit)
    ) {
      droppedRows++;
      continue;
    }

    const dedupeKey = `${orderId}::${productName}`;
    if (seenKeys.has(dedupeKey)) {
      duplicateLineItemsRemoved++;
      continue;
    }
    seenKeys.add(dedupeKey);

    if (orderDate < minDate) minDate = orderDate;
    if (orderDate > maxDate) maxDate = orderDate;
    distinctOrders.add(orderId);
    distinctCustomers.add(customerId);
    distinctProducts.add(productName);

    records.push({
      orderId,
      orderDate,
      yearMonth: orderDate.slice(0, 7),
      customerId,
      customerName,
      productName,
      category,
      region,
      city,
      quantity: Math.round(quantity),
      unitPrice,
      sales,
      discount,
      profit,
      paymentMode,
    });
  }

  return {
    records,
    report: {
      totalRawRows: rawRows.length,
      validRows: records.length,
      droppedRows,
      trimmedFields,
      normalizedCategories,
      duplicateLineItemsRemoved,
      minDate: records.length > 0 ? minDate : "",
      maxDate: records.length > 0 ? maxDate : "",
      distinctOrders: distinctOrders.size,
      distinctCustomers: distinctCustomers.size,
      distinctProducts: distinctProducts.size,
      isSynthetic: true,
    },
  };
}
