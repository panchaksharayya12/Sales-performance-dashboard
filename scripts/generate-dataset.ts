import fs from "node:fs";
import path from "node:path";
import Papa from "papaparse";

/**
 * Deterministic PRNG (Mulberry32) so synthetic dataset generation
 * is 100% reproducible across environments.
 */
function createSeededRng(seed: number) {
  let state = seed >>> 0;
  return function next(): number {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface ProductSpec {
  name: string;
  category:
    | "Workspace Furniture"
    | "Computing & Peripherals"
    | "Office Supplies & Paper"
    | "Storage & Networking";
  unitPrice: number;
  unitCost: number;
  weight: number; // relative demand frequency
  maxQty: number;
  discountBias: number; // 0..1 tendency toward steeper discounts
}

const PRODUCTS: ProductSpec[] = [
  // Workspace Furniture
  {
    name: "Sit-Stand Bamboo Desk Pro",
    category: "Workspace Furniture",
    unitPrice: 749,
    unitCost: 472,
    weight: 4.5,
    maxQty: 4,
    discountBias: 0.25,
  },
  {
    name: "ErgoMesh Executive Chair",
    category: "Workspace Furniture",
    unitPrice: 520,
    unitCost: 332,
    weight: 5.5,
    maxQty: 5,
    discountBias: 0.2,
  },
  {
    name: "Acoustic Felt Wall Panels (6-Pack)",
    category: "Workspace Furniture",
    unitPrice: 215,
    unitCost: 126,
    weight: 4.0,
    maxQty: 6,
    discountBias: 0.15,
  },
  {
    name: "Dual Pneumatic Monitor Arm",
    category: "Workspace Furniture",
    unitPrice: 165,
    unitCost: 96,
    weight: 4.8,
    maxQty: 6,
    discountBias: 0.15,
  },
  {
    name: "Architectural LED Task Lamp",
    category: "Workspace Furniture",
    unitPrice: 138,
    unitCost: 80,
    weight: 4.2,
    maxQty: 6,
    discountBias: 0.1,
  },
  {
    name: "Compact Studio Credenza",
    category: "Workspace Furniture",
    unitPrice: 430,
    unitCost: 345,
    weight: 2.3,
    maxQty: 3,
    discountBias: 0.5, // bulkier item discounted more frequently -> tighter net margin
  },

  // Computing & Peripherals
  {
    name: 'UltraSharp 32" 4K Studio Display',
    category: "Computing & Peripherals",
    unitPrice: 890,
    unitCost: 638,
    weight: 5.2,
    maxQty: 4,
    discountBias: 0.3,
  },
  {
    name: "Thunderbolt 4 Pro Dock",
    category: "Computing & Peripherals",
    unitPrice: 285,
    unitCost: 190,
    weight: 5.4,
    maxQty: 5,
    discountBias: 0.2,
  },
  {
    name: "Tactile Mechanical Keyboard",
    category: "Computing & Peripherals",
    unitPrice: 168,
    unitCost: 98,
    weight: 6.2,
    maxQty: 6,
    discountBias: 0.15,
  },
  {
    name: "Precision Wireless Trackpad",
    category: "Computing & Peripherals",
    unitPrice: 125,
    unitCost: 78,
    weight: 5.0,
    maxQty: 6,
    discountBias: 0.15,
  },
  {
    name: "ANC Studio Wireless Headset",
    category: "Computing & Peripherals",
    unitPrice: 245,
    unitCost: 162,
    weight: 4.9,
    maxQty: 5,
    discountBias: 0.25,
  },
  {
    name: "Compact Conference Webcam 4K",
    category: "Computing & Peripherals",
    unitPrice: 145,
    unitCost: 124,
    weight: 3.1,
    maxQty: 5,
    discountBias: 0.65, // high discounting on thin margin creates real margin pressure
  },

  // Office Supplies & Paper
  {
    name: "Linen Hardcover Ledger Set (3-Pack)",
    category: "Office Supplies & Paper",
    unitPrice: 42,
    unitCost: 19.5,
    weight: 6.8,
    maxQty: 10,
    discountBias: 0.08,
  },
  {
    name: "Milled Brass Rollerball Pen",
    category: "Office Supplies & Paper",
    unitPrice: 64,
    unitCost: 30,
    weight: 5.6,
    maxQty: 8,
    discountBias: 0.08,
  },
  {
    name: "Recycled Cotton Printer Ream (Case)",
    category: "Office Supplies & Paper",
    unitPrice: 58,
    unitCost: 35,
    weight: 6.0,
    maxQty: 10,
    discountBias: 0.12,
  },
  {
    name: "Merino Wool Felt Desk Mat",
    category: "Office Supplies & Paper",
    unitPrice: 48,
    unitCost: 23,
    weight: 6.5,
    maxQty: 8,
    discountBias: 0.1,
  },
  {
    name: "Modular Walnut Desk Tray",
    category: "Office Supplies & Paper",
    unitPrice: 76,
    unitCost: 40,
    weight: 4.5,
    maxQty: 6,
    discountBias: 0.12,
  },
  {
    name: "Bulk Adhesive Sticky Cubes (24-Pack)",
    category: "Office Supplies & Paper",
    unitPrice: 26,
    unitCost: 19.5,
    weight: 2.2,
    maxQty: 6,
    discountBias: 0.35,
  },

  // Storage & Networking
  {
    name: "Tri-Band Mesh Wi-Fi 7 System",
    category: "Storage & Networking",
    unitPrice: 360,
    unitCost: 248,
    weight: 3.8,
    maxQty: 4,
    discountBias: 0.25,
  },
  {
    name: "Desktop 4-Bay NAS Vault",
    category: "Storage & Networking",
    unitPrice: 580,
    unitCost: 418,
    weight: 3.1,
    maxQty: 3,
    discountBias: 0.22,
  },
  {
    name: "Braided Under-Desk Power Channel",
    category: "Storage & Networking",
    unitPrice: 78,
    unitCost: 44,
    weight: 5.0,
    maxQty: 8,
    discountBias: 0.12,
  },
  {
    name: "Encrypted Portable SSD 2TB",
    category: "Storage & Networking",
    unitPrice: 195,
    unitCost: 129,
    weight: 5.3,
    maxQty: 6,
    discountBias: 0.18,
  },
  {
    name: "6-Port GaN Desktop Charger",
    category: "Storage & Networking",
    unitPrice: 89,
    unitCost: 50,
    weight: 5.6,
    maxQty: 7,
    discountBias: 0.12,
  },
  {
    name: "Cat6a Braided Patch Bundle (10m)",
    category: "Storage & Networking",
    unitPrice: 34,
    unitCost: 24.5,
    weight: 2.6,
    maxQty: 6,
    discountBias: 0.3,
  },
];

interface RegionCitySpec {
  region: "Northeast" | "Southeast" | "Midwest" | "Southwest" | "West";
  regionWeight: number;
  discountAdd: number;
  cities: Array<{ name: string; weight: number }>;
}

const REGIONS: RegionCitySpec[] = [
  {
    region: "Northeast",
    regionWeight: 0.25,
    discountAdd: 0.0,
    cities: [
      { name: "New York", weight: 0.52 },
      { name: "Boston", weight: 0.28 },
      { name: "Philadelphia", weight: 0.2 },
    ],
  },
  {
    region: "West",
    regionWeight: 0.27,
    discountAdd: 0.0,
    cities: [
      { name: "San Francisco", weight: 0.34 },
      { name: "Los Angeles", weight: 0.32 },
      { name: "Seattle", weight: 0.21 },
      { name: "Denver", weight: 0.13 },
    ],
  },
  {
    region: "Southeast",
    regionWeight: 0.19,
    discountAdd: 0.02,
    cities: [
      { name: "Atlanta", weight: 0.44 },
      { name: "Miami", weight: 0.32 },
      { name: "Charlotte", weight: 0.24 },
    ],
  },
  {
    region: "Midwest",
    regionWeight: 0.15,
    discountAdd: 0.03,
    cities: [
      { name: "Chicago", weight: 0.56 },
      { name: "Minneapolis", weight: 0.25 },
      { name: "Detroit", weight: 0.19 },
    ],
  },
  {
    region: "Southwest",
    regionWeight: 0.14,
    discountAdd: 0.01,
    cities: [
      { name: "Dallas", weight: 0.42 },
      { name: "Austin", weight: 0.34 },
      { name: "Phoenix", weight: 0.24 },
    ],
  },
];

const FIRST_NAMES = [
  "Elena",
  "Marcus",
  "Priya",
  "Daniel",
  "Claire",
  "Mateo",
  "Hannah",
  "Nolan",
  "Aisha",
  "Liam",
  "Sofia",
  "Owen",
  "Maya",
  "Caleb",
  "Nadia",
  "Julian",
  "Tessa",
  "Devon",
  "Chloe",
  "Isaac",
  "Rachel",
  "Victor",
  "Amara",
  "Ethan",
  "Gemma",
  "Lucas",
  "Zoe",
  "Simon",
  "Leila",
  "Adrian",
];

const LAST_NAMES = [
  "Vance",
  "Mercer",
  "Patel",
  "Kowalski",
  "Chen",
  "Alvarez",
  "Lindqvist",
  "Brooks",
  "Okafor",
  "Gallagher",
  "Moreau",
  "Sato",
  "Whitman",
  "Reyes",
  "Sinclair",
  "Haddad",
  "brennan",
  "Navarro",
  "Keller",
  "Chauhan",
  "Foster",
  "Delgado",
  "Park",
  "Donovan",
  "Almeida",
  "Sterling",
];

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

interface CustomerProfile {
  id: string;
  name: string;
  homeRegion: RegionCitySpec;
  homeCity: string;
  preferredPayment:
    | "Corporate Card"
    | "ACH Bank Transfer"
    | "Digital Wallet"
    | "Net-30 Invoice";
}

function pickWeighted<T>(
  items: T[],
  getWeight: (item: T) => number,
  rng: () => number
): T {
  const total = items.reduce((sum, item) => sum + getWeight(item), 0);
  let target = rng() * total;
  for (const item of items) {
    target -= getWeight(item);
    if (target <= 0) return item;
  }
  return items[items.length - 1];
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function formatDateIso(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function main() {
  const rng = createSeededRng(20261215);

  // Build 260 synthetic customer accounts across regions
  const customers: CustomerProfile[] = [];
  const usedNames = new Set<string>();
  for (let i = 1; i <= 260; i++) {
    let fullName = "";
    while (!fullName || usedNames.has(fullName)) {
      const first = FIRST_NAMES[Math.floor(rng() * FIRST_NAMES.length)];
      const last = capitalize(
        LAST_NAMES[Math.floor(rng() * LAST_NAMES.length)]
      );
      fullName = `${first} ${last}`;
    }
    usedNames.add(fullName);

    const homeRegion = pickWeighted(REGIONS, (r) => r.regionWeight, rng);
    const homeCity = pickWeighted(
      homeRegion.cities,
      (c) => c.weight,
      rng
    ).name;

    const rPay = rng();
    const preferredPayment =
      rPay < 0.41
        ? "Corporate Card"
        : rPay < 0.67
          ? "ACH Bank Transfer"
          : rPay < 0.88
            ? "Digital Wallet"
            : "Net-30 Invoice";

    customers.push({
      id: `CUST-${String(1000 + i)}`,
      name: fullName,
      homeRegion,
      homeCity,
      preferredPayment,
    });
  }

  // Generate daily order volume from 2024-12-01 to 2026-12-15
  const start = new Date("2024-12-01T00:00:00Z");
  const end = new Date("2026-12-15T00:00:00Z");

  const MONTH_SEASONALITY: Record<number, number> = {
    0: 0.78, // Jan post-holiday normalization
    1: 0.84, // Feb
    2: 0.98, // Mar Q1 close
    3: 0.94, // Apr
    4: 1.02, // May
    5: 1.12, // Jun mid-year procurement
    6: 0.96, // Jul
    7: 1.04, // Aug back-to-studio
    8: 1.16, // Sep Q3 close
    9: 1.14, // Oct
    10: 1.34, // Nov peak enterprise & holiday
    11: 1.28, // Dec year-end budget spend
  };

  interface CsvRow {
    "Order ID": string;
    "Order Date": string;
    "Customer ID": string;
    "Customer Name": string;
    "Product Name": string;
    Category: string;
    Region: string;
    City: string;
    Quantity: number;
    "Unit Price": string;
    Sales: string;
    Discount: string;
    Profit: string;
    "Payment Mode": string;
  }

  const rows: CsvRow[] = [];
  let orderSeq = 1;

  for (
    let day = new Date(start);
    day <= end;
    day.setUTCDate(day.getUTCDate() + 1)
  ) {
    const year = day.getUTCFullYear();
    const month = day.getUTCMonth();
    const dayOfWeek = day.getUTCDay();

    // YoY organic growth (~16% higher volume in 2026 vs 2025)
    const yearMultiplier = year === 2026 ? 1.16 : year === 2025 ? 1.0 : 0.96;
    const weekdayFactor = dayOfWeek === 0 || dayOfWeek === 6 ? 0.74 : 1.08;
    const baseOrders =
      5.5 * MONTH_SEASONALITY[month] * yearMultiplier * weekdayFactor;

    // Poisson-like order count around baseOrders
    const numOrders = Math.max(
      2,
      Math.round(baseOrders + (rng() + rng() - 1) * 2.3)
    );

    const orderDateStr = formatDateIso(day);

    for (let o = 0; o < numOrders; o++) {
      const orderId = `TL-${year}-${String(orderSeq).padStart(5, "0")}`;
      orderSeq++;

      const customer = customers[Math.floor(rng() * customers.length)];
      // 88% chance customer orders from home region; 12% satellite office
      const regionObj =
        rng() < 0.88
          ? customer.homeRegion
          : pickWeighted(REGIONS, (r) => r.regionWeight, rng);
      const city =
        regionObj.region === customer.homeRegion.region && rng() < 0.85
          ? customer.homeCity
          : pickWeighted(regionObj.cities, (c) => c.weight, rng).name;

      // Payment mode
      const paymentMode =
        rng() < 0.76
          ? customer.preferredPayment
          : pickWeighted(
              [
                "Corporate Card",
                "ACH Bank Transfer",
                "Digital Wallet",
                "Net-30 Invoice",
              ] as const,
              (p) =>
                p === "Corporate Card"
                  ? 41
                  : p === "ACH Bank Transfer"
                    ? 26
                    : p === "Digital Wallet"
                      ? 21
                      : 12,
              rng
            );

      // Multi-item orders (1 to 3 items, B2B payment modes lean more multi-item)
      const multiChance =
        paymentMode === "Net-30 Invoice" || paymentMode === "ACH Bank Transfer"
          ? 0.4
          : 0.25;
      const lineCount =
        rng() < multiChance ? (rng() < 0.3 ? 3 : 2) : 1;

      const chosenProducts = new Set<string>();
      for (let line = 0; line < lineCount; line++) {
        let product = pickWeighted(PRODUCTS, (p) => p.weight, rng);
        let guard = 0;
        while (chosenProducts.has(product.name) && guard < 15) {
          product = pickWeighted(PRODUCTS, (p) => p.weight, rng);
          guard++;
        }
        if (chosenProducts.has(product.name)) continue;
        chosenProducts.add(product.name);

        // Quantity scaled slightly for B2B payment modes
        const b2bBoost =
          paymentMode === "Net-30 Invoice" ||
          paymentMode === "ACH Bank Transfer"
            ? 1.25
            : 1.0;
        const rawQty =
          1 + Math.floor(Math.pow(rng(), 1.45) * product.maxQty * b2bBoost);
        const quantity = Math.max(1, Math.min(product.maxQty + 2, rawQty));

        // Discrete realistic discount tiers: 0, 0.05, 0.10, 0.15, 0.20, 0.25
        const dRoll =
          rng() +
          product.discountBias * 0.35 +
          regionObj.discountAdd +
          (quantity >= 4 ? 0.12 : 0);
        let discount = 0;
        if (dRoll > 1.24) discount = 0.25;
        else if (dRoll > 1.06) discount = 0.2;
        else if (dRoll > 0.88) discount = 0.15;
        else if (dRoll > 0.72) discount = 0.1;
        else if (dRoll > 0.55) discount = 0.05;

        // Slight seasonal list price stability with exact Unit Price
        const unitPrice = product.unitPrice;
        const grossSales = quantity * unitPrice;
        const sales = round2(grossSales * (1 - discount));
        // Slight cost variance (+/- 2%) simulating fulfillment/shipping per region
        const fulfillmentVariance = 0.985 + rng() * 0.03;
        const totalCost = quantity * product.unitCost * fulfillmentVariance;
        const profit = round2(sales - totalCost);

        rows.push({
          "Order ID": orderId,
          "Order Date": orderDateStr,
          "Customer ID": customer.id,
          "Customer Name": customer.name,
          "Product Name": product.name,
          Category: product.category,
          Region: regionObj.region,
          City: city,
          Quantity: quantity,
          "Unit Price": unitPrice.toFixed(2),
          Sales: sales.toFixed(2),
          Discount: discount.toFixed(2),
          Profit: profit.toFixed(2),
          "Payment Mode": paymentMode,
        });
      }
    }
  }

  const outDir = path.join(process.cwd(), "data");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "sales_data.csv");

  const csv = Papa.unparse(rows, {
    header: true,
    newline: "\n",
  });

  fs.writeFileSync(outPath, csv, "utf8");

  const distinctOrders = new Set(rows.map((r) => r["Order ID"])).size;
  console.log(
    `Generated ${rows.length} rows (${distinctOrders} distinct orders) at ${outPath}`
  );
}

main();
