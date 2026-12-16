# TerraLedger — Sales Intelligence Platform

TerraLedger is a full-stack commercial sales analytics and business intelligence web application built with Next.js, TypeScript, Tailwind CSS, Recharts, Framer Motion, and PapaParse. It provides business owners and revenue operations teams with an editorial, high-clarity workspace to inspect revenue, realized profit, order volume, category and regional margins, SKU performance, and discount compression across 6,407 validated sales transactions.

> **Synthetic Dataset Disclosure:** All customer names, order IDs, transaction histories, and financial figures in `data/sales_data.csv` are 100% synthetic and generated deterministically for analytics demonstration and portfolio evaluation. No external paid APIs or proprietary records are used.

---

## Live Deployment & Walkthrough

- **Live Website (Vercel):** [TerraLedger — Sales Intelligence Platform](https://sales-performance-dashboard-orpin.vercel.app/)
- **Walkthrough Recording:** [terraledger-walkthrough.webm](screenshots/terraledger-walkthrough.webm)
- **Project Report:** [docs/project-report.md](docs/project-report.md)
- **Calculations Specification:** [docs/business-calculations.md](docs/business-calculations.md)

---

## Business Problem & Objectives

Growing multi-region merchandise and workspace hardware distributors routinely struggle with fragmented CSV exports, inflated order counts on multi-item invoices, and unmonitored margin erosion from ad-hoc sales discounting. TerraLedger solves this by unifying ingestion, validation, and aggregation in a single calculation layer that drives:

- Top-line and net-profit tracking with authentic equal-length prior-period comparisons.
- Category and SKU profitability diagnostics highlighting margin-dilutive discounting.
- Territory and city-level revenue visibility mapped to genuine U.S. geographic coordinates.
- Self-serve transaction exploration with instant search, sorting, pagination, and CSV export.
- Rule-verified Business Insights separating observed metrics from recommended actions.

---

## Technology Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript 5.8
- **Styling & Design System:** Tailwind CSS 4.1 (`@tailwindcss/postcss`), self-hosted `@fontsource` typography (`Newsreader`, `Plus Jakarta Sans`, `JetBrains Mono`)
- **Visualizations & Mapping:** Recharts 3, `d3-geo`, `topojson-client`, `us-atlas`
- **Motion & Interaction:** Framer Motion 12 (with `<MotionConfig reducedMotion="user">`)
- **Data Parsing & Export:** PapaParse 5
- **Testing & Tooling:** Vitest 3, `tsx`

---

## Dataset Description (`data/sales_data.csv`)

Generated reproducibly via `scripts/generate-dataset.ts` (seeded PRNG) and audited via `scripts/validate-dataset.ts`:

- **Records:** `6,407` order line items across `4,536` distinct orders (`260` customer accounts)
- **Timeframe:** `2024-12-01` through `2026-12-15`
- **Categories (4):** `Workspace Furniture`, `Computing & Peripherals`, `Office Supplies & Paper`, `Storage & Networking`
- **Catalog:** `24` distinct SKUs
- **Geography:** `5` U.S. regions (`West`, `Northeast`, `Southeast`, `Midwest`, `Southwest`) across `16` real U.S. cities
- **Payment Modes (4):** `Corporate Card`, `ACH Bank Transfer`, `Digital Wallet`, `Net-30 Invoice`
- **Columns (14):** `Order ID`, `Order Date`, `Customer ID`, `Customer Name`, `Product Name`, `Category`, `Region`, `City`, `Quantity`, `Unit Price`, `Sales`, `Discount`, `Profit`, `Payment Mode`

### Data Cleaning Process (`src/lib/cleaning.ts`)

Every read of `data/sales_data.csv` passes through `parseAndCleanSalesCsv`:

1. Parses CSV headers and skips empty trailing lines with PapaParse.
2. Trims leading/trailing whitespace on string identifiers (`Order ID`, `Customer ID`, `Customer Name`, `Product Name`, `City`).
3. Normalizes `Category`, `Region`, and `Payment Mode` values against strict domain enums.
4. Validates ISO dates and numeric bounds (`Quantity > 0`, `Unit Price > 0`, `Sales >= 0`, `0 <= Discount < 1`).
5. Deduplicates `(Order ID, Product Name)` line pairs and emits a live `DataCleaningReport` surfaced in the header status popover and Settings page.

---

## KPI Definitions (`src/lib/analytics.ts`)

| Metric | Definition |
| --- | --- |
| Total Revenue | `Sum(Sales)` across active filter set |
| Total Profit | `Sum(Profit)` across active filter set |
| Total Orders | `CountDistinct(Order ID)` so multi-line orders are never double-counted |
| Units Sold | `Sum(Quantity)` across active filter set |
| Profit Margin | `(Total Profit / Total Revenue) * 100` (safe `0%` fallback on zero revenue) |
| Average Order Value (AOV) | `Total Revenue / Total Orders` |
| Average Selling Price (ASP) | `Total Revenue / Units Sold` |

Full details on period comparison windows and edge-case guards are documented in [docs/business-calculations.md](docs/business-calculations.md).

---

## Dashboard Features

- **Overview (`/`):** 5 KPI cards with tabular numerals, mini trend sparklines, and prior-period deltas; operational metrics strip; 6 interactive charts; and top calculated executive findings.
- **Sales Analytics (`/analytics`):** All 8 analytical visualizations (Monthly Revenue Trend, Monthly Orders Trend, Revenue vs Profit, Payment Mode Distribution, Sales by Category, Profit by Category, Regional Sales Performance, Top 10 Products) plus Discount Tier Profitability Impact matrix.
- **Product Performance (`/products`):** Top 10 vs Lowest 10 SKU comparison, searchable & sortable SKU matrix, and interactive SKU inspection modal (`Escape` or click to close, one-click filter isolation).
- **Regional Performance (`/regions`):** Territory summary cards, genuine U.S. Albers geographic city bubble map (`us-atlas` + `d3-geo`), metric-toggleable bar comparison, and `By Region` / `By City` breakdown tables.
- **Orders Explorer (`/orders`):** Fast full-text search, multi-column sorting, configurable pagination (`15`/`25`/`50`/`100`), order line-item breakdown modal, and filtered CSV export via PapaParse.
- **Business Insights (`/insights`):** Category-filterable cards computed strictly from active data, separating empirical **Data Observations** from actionable **Business Recommendations**.
- **Settings / About (`/settings`):** Live ingestion audit report, calculation formulas reference, semantic color palette tokens, and full dataset download.

---

## Screenshots

| Overview (Desktop 1440x900) | Sales Analytics |
| --- | --- |
| ![Overview](screenshots/overview.png) | ![Sales Analytics](screenshots/analytics.png) |

| Product Performance | Regional Performance |
| --- | --- |
| ![Product Performance](screenshots/products.png) | ![Regional Performance](screenshots/regions.png) |

| Orders Explorer | Business Insights |
| --- | --- |
| ![Orders Explorer](screenshots/orders.png) | ![Business Insights](screenshots/insights.png) |

| Settings & Audit | Mobile Overview (390x844) |
| --- | --- |
| ![Settings](screenshots/settings.png) | ![Mobile Overview](screenshots/mobile-overview.png) |

---

## How to Install and Run

```bash
# 1. Clone the repository
git clone https://github.com/panchaksharayya12/Sales-performance-dashboard.git
cd Sales-performance-dashboard

# 2. Install dependencies
npm install

# 3. (Optional) Regenerate and validate the synthetic dataset
npm run generate-data
npm run validate-data

# 4. Run type checks and automated tests
npm run typecheck
npm run test

# 5. Build and start the production server
npm run build
npm run start
```

Open `http://localhost:3000` in your browser.

---

## Project Folder Structure

```text
Sales-performance-dashboard/
|-- data/
|   `-- sales_data.csv
|-- docs/
|   |-- business-calculations.md
|   `-- project-report.md
|-- screenshots/
|   |-- overview.png
|   |-- overview-full.png
|   |-- analytics.png
|   |-- products.png
|   |-- regions.png
|   |-- orders.png
|   |-- insights.png
|   |-- settings.png
|   |-- mobile-overview.png
|   `-- terraledger-walkthrough.webm
|-- scripts/
|   |-- generate-dataset.ts
|   `-- validate-dataset.ts
|-- src/
|   |-- app/
|   |   |-- analytics/page.tsx
|   |   |-- api/sales/route.ts
|   |   |-- insights/page.tsx
|   |   |-- orders/page.tsx
|   |   |-- products/page.tsx
|   |   |-- regions/page.tsx
|   |   |-- settings/page.tsx
|   |   |-- globals.css
|   |   |-- icon.svg
|   |   |-- layout.tsx
|   |   `-- page.tsx
|   |-- charts/
|   |-- components/
|   |-- data/
|   |-- lib/
|   |   `-- __tests__/
|   `-- types/
|-- next.config.ts
|-- package.json
|-- tsconfig.json
|-- vitest.config.ts
`-- README.md
```

---

## Key Findings (2026 YTD Baseline: Jan 1 – Dec 15, 2026)

- **Top-Line Growth:** 2026 YTD revenue reached `$1,936,777` (`+19.3%` vs `$1.62M` prior window) with `$594,101` net profit (`+19.8%`) across `2,281` distinct orders (`10,977` units) at a `30.7%` margin. (Full 24.5-month dataset totals `$3,803,152.45` revenue and `$1,163,238.20` profit at `30.59%` margin.)
- **Category Divergence:** `Computing & Peripherals` generated the largest revenue share (`$688,372`, `35.5%` share, `26.2%` margin), whereas `Office Supplies & Paper` achieved the strongest net margin (`44.4%`).
- **Regional Leaders:** `West` led sales volume (`$539,890`, `27.9%` share, AOV `$862.44`), while `Midwest` posted the highest regional margin (`31.4%`).
- **SKU Extremes:** `UltraSharp 32" 4K Studio Display` led revenue (`$315,060`, `22.9%` margin), while `Compact Conference Webcam 4K` generated the lowest net profit (`$692`, `2.3%` margin) due to heavy discounting on narrow unit spreads.
- **Discount Compression:** Full-price items (`0%` discount) delivered a `35.8%` margin, compared to `30.6%` at `5%–10%` discounts and `22.1%` at `15%–25%` discounts—a `13.7` percentage-point margin drop.
- **Settlement Patterns:** `ACH Bank Transfer` accounted for the largest revenue share (`35.8%`) and highest AOV (`$1,039.16`), while `Corporate Card` handled the largest transaction count (`885` orders).

---

## Limitations & Future Improvements

- **Synthetic Data Scope:** Transaction dynamics reflect a seeded deterministic model rather than live ERP/CRM feeds.
- **Single-Currency Assumption:** All values are computed and displayed in USD.
- **Future Enhancements:** Add customer cohort retention curves, multi-currency FX conversion, scheduled CSV/PDF executive snapshots, and live warehouse database connectors (PostgreSQL / BigQuery).
