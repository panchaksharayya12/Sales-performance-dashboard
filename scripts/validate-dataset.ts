import fs from "node:fs";
import path from "node:path";
import Papa from "papaparse";

const REQUIRED_COLUMNS = [
  "Order ID",
  "Order Date",
  "Customer ID",
  "Customer Name",
  "Product Name",
  "Category",
  "Region",
  "City",
  "Quantity",
  "Unit Price",
  "Sales",
  "Discount",
  "Profit",
  "Payment Mode",
] as const;

function main() {
  const csvPath = path.join(process.cwd(), "data", "sales_data.csv");
  if (!fs.existsSync(csvPath)) {
    throw new Error(`Dataset not found at ${csvPath}`);
  }

  const raw = fs.readFileSync(csvPath, "utf8");
  const parsed = Papa.parse<Record<string, string>>(raw, {
    header: true,
    skipEmptyLines: true,
  });

  if (parsed.errors.length > 0) {
    throw new Error(
      `CSV parse errors: ${parsed.errors.map((e) => e.message).join("; ")}`
    );
  }

  const headers = parsed.meta.fields ?? [];
  for (const col of REQUIRED_COLUMNS) {
    if (!headers.includes(col)) {
      throw new Error(`Missing required column: ${col}`);
    }
  }

  const rows = parsed.data;
  if (rows.length < 5000) {
    throw new Error(`Expected >= 5,000 rows, found ${rows.length}`);
  }

  const lineKeys = new Set<string>();
  const distinctOrders = new Set<string>();
  const distinctCustomers = new Set<string>();
  const distinctProducts = new Set<string>();
  const distinctRegions = new Set<string>();
  const distinctCategories = new Set<string>();
  const distinctPayments = new Set<string>();

  let minDate = "9999-99-99";
  let maxDate = "0000-00-00";
  let totalSales = 0;
  let totalProfit = 0;
  let totalQuantity = 0;

  rows.forEach((row, idx) => {
    for (const col of REQUIRED_COLUMNS) {
      const val = row[col];
      if (val === undefined || val === null || String(val).trim() === "") {
        throw new Error(`Missing value in column "${col}" at row ${idx + 2}`);
      }
    }

    const date = row["Order Date"];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new Error(`Invalid Order Date "${date}" at row ${idx + 2}`);
    }
    if (date < minDate) minDate = date;
    if (date > maxDate) maxDate = date;

    const lineKey = `${row["Order ID"]}::${row["Product Name"]}`;
    if (lineKeys.has(lineKey)) {
      throw new Error(
        `Duplicate (Order ID, Product Name) "${lineKey}" at row ${idx + 2}`
      );
    }
    lineKeys.add(lineKey);

    const qty = Number(row.Quantity);
    const unitPrice = Number(row["Unit Price"]);
    const sales = Number(row.Sales);
    const discount = Number(row.Discount);
    const profit = Number(row.Profit);

    if (!Number.isInteger(qty) || qty <= 0) {
      throw new Error(`Invalid Quantity ${qty} at row ${idx + 2}`);
    }
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      throw new Error(`Invalid Unit Price ${unitPrice} at row ${idx + 2}`);
    }
    if (!Number.isFinite(sales) || sales <= 0) {
      throw new Error(`Invalid Sales ${sales} at row ${idx + 2}`);
    }
    if (!Number.isFinite(discount) || discount < 0 || discount >= 1) {
      throw new Error(`Invalid Discount ${discount} at row ${idx + 2}`);
    }
    if (!Number.isFinite(profit)) {
      throw new Error(`Invalid Profit ${profit} at row ${idx + 2}`);
    }

    const expectedSales = Math.round(qty * unitPrice * (1 - discount) * 100) / 100;
    if (Math.abs(sales - expectedSales) > 0.02) {
      throw new Error(
        `Sales mismatch at row ${idx + 2}: got ${sales}, expected ${expectedSales}`
      );
    }

    distinctOrders.add(row["Order ID"]);
    distinctCustomers.add(row["Customer ID"]);
    distinctProducts.add(row["Product Name"]);
    distinctRegions.add(row.Region);
    distinctCategories.add(row.Category);
    distinctPayments.add(row["Payment Mode"]);

    totalSales += sales;
    totalProfit += profit;
    totalQuantity += qty;
  });

  console.log("Dataset validation PASSED:");
  console.log(`  Rows:               ${rows.length.toLocaleString()}`);
  console.log(`  Distinct Orders:    ${distinctOrders.size.toLocaleString()}`);
  console.log(`  Distinct Customers: ${distinctCustomers.size}`);
  console.log(`  Distinct Products:  ${distinctProducts.size}`);
  console.log(`  Categories:         ${Array.from(distinctCategories).join(", ")}`);
  console.log(`  Regions:            ${Array.from(distinctRegions).join(", ")}`);
  console.log(`  Payment Modes:      ${Array.from(distinctPayments).join(", ")}`);
  console.log(`  Date Range:         ${minDate} to ${maxDate}`);
  console.log(`  Total Revenue:      $${totalSales.toFixed(2)}`);
  console.log(`  Total Profit:       $${totalProfit.toFixed(2)}`);
  console.log(
    `  Profit Margin:      ${((totalProfit / totalSales) * 100).toFixed(2)}%`
  );
  console.log(`  Total Quantity:     ${totalQuantity.toLocaleString()}`);
}

main();
