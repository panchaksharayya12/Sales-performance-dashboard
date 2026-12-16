# TerraLedger — Project Execution & Analytical Report

**Project:** TerraLedger — Sales Performance Dashboard (Project 01)  
**Author:** Panchaksharayya  
**Live Deployment:** https://sales-performance-dashboard-orpin.vercel.app/  
**Repository:** https://github.com/panchaksharayya12/Sales-performance-dashboard  
**Dataset:** `data/sales_data.csv` (Synthetic, 6,407 validated line items)

---

## 1. Executive Summary

TerraLedger was designed and built as an editorial business intelligence and sales performance platform tailored for leadership, finance, and revenue operations teams. Rather than adopting generic dashboard conventions, the product pairs an editorial serif and tabular-numeric hierarchy with a restrained natural palette (Warm Ivory `#F4F0E7`, Deep Forest `#24372D`, Sage Green `#668B70`, Terracotta `#D8784B`, Muted Brass `#D9B878`, and Dark Ink `#242824`).

Across the complete `2024-12-01` to `2026-12-15` ledger (`6,407` line items, `4,536` distinct orders, `260` accounts), the business realized `$3,803,152.45` in net sales and `$1,163,238.20` in net profit (`30.59%` margin). Under the default `2026 YTD` operational view (`Jan 1 – Dec 15, 2026`), revenue reached `$1,936,777` (`+19.3%` over the equal-length prior baseline) with `$594,101` net profit (`+19.8%`) and an Average Order Value of `$849.09`.

---

## 2. Design & Architecture Decisions

### Visual & Ergonomic Benchmarks
- **Financial Tables (Stripe Pattern):** Left-aligned entity fields, right-aligned `tabular-nums` currency/quantity columns, hairline row dividers, and status dots for payment modes.
- **Navigation Shell (Linear Pattern):** Collapsible `248px` to `72px` desktop sidebar (`[` keyboard toggle), mobile slide-over drawer, and crisp active-route indicators.
- **Card Hierarchy (PostHog & Tableau Patterns):** High-contrast card titles and subtitles paired with uncluttered Recharts visualizations, horizontal category/product bars to avoid rotated axis labels, and informative custom tooltips.

### Technical Architecture
- **Single Source of Truth (`data/sales_data.csv`):** Loaded server-side by `/api/sales`, cleaned and schema-validated via PapaParse (`src/lib/cleaning.ts`), and hydrated into `SalesDataProvider`.
- **Unified Analytics Engine (`src/lib/analytics.ts`):** Every KPI, chart, table, and Business Insight derives from shared pure functions so totals reconcile identically across all seven views.
- **Zero-Overflow Responsive Layout:** Tested at `1440x900` desktop and `390x844` mobile viewports with zero horizontal overflow (`scrollWidth <= innerWidth`).

---

## 3. Dataset Engineering & Quality Verification

The synthetic dataset (`scripts/generate-dataset.ts`) models realistic B2B and studio hardware procurement across 24 products, 4 categories, 5 U.S. regions, 16 cities with real coordinates, and 4 payment modes. Multi-item orders share consistent `Order ID`, `Customer ID`, `Order Date`, `Region`, `City`, and `Payment Mode` attributes while guaranteeing zero duplicate `(Order ID, Product Name)` rows.

Running `npm run validate-data` verified:
- **Rows Validated:** `6,407`
- **Distinct Orders:** `4,536`
- **Dropped / Malformed Rows:** `0`
- **Duplicate Line Items Removed:** `0`
- **Numeric Reconciliation:** `Sales == round(Quantity * Unit Price * (1 - Discount), 2)` verified on every record.

---

## 4. Analytical Findings & Strategic Recommendations

### Category Performance
- **Observation:** `Computing & Peripherals` generated `$688,372` (`35.5%` revenue share, `26.2%` margin) in 2026 YTD, leading top-line volume, while `Office Supplies & Paper` produced the strongest profitability rate (`44.4%` margin, `$86,260` profit).
- **Recommendation:** Attach high-margin `Office Supplies & Paper` consumables as checkout bundles alongside core hardware orders to lift portfolio gross margin above `30.7%`.

### Regional Footprint
- **Observation:** `West` (`$539,890`, `27.9%` share, AOV `$862.44`) and `Northeast` (`$492,000` range, `25.4%` share) drive over half of total revenue, while `Midwest` leads regional margin efficiency (`31.4%`). `Southwest` trails volume (`$268,810`, `13.9%` share).
- **Recommendation:** Audit freight and promotional discount thresholds in `Southwest` while expanding enterprise hardware outreach in `West` and `Northeast`.

### Pricing & Discount Compression
- **Observation:** Line items sold at `0%` discount achieved a `35.8%` margin (`$831,545` revenue, `$298,056` profit), `5%–10%` discounts returned `30.6%` margin, and `15%–25%` discounts compressed margin to `22.1%`. On `Compact Conference Webcam 4K`, frequent discounting reduced YTD net margin to `2.3%` (`$692` profit).
- **Recommendation:** Replace unconditional `15%–25%` discounts with minimum-quantity volume tiers and enforce a `15%` discount ceiling on narrow-margin peripherals.

### Settlement Channel Dynamics
- **Observation:** `ACH Bank Transfer` delivered the highest Average Order Value (`$1,039.16`, `35.8%` revenue share) ahead of `Net-30 Invoice` (`$958` AOV) and `Corporate Card` (`885` orders, `$755` AOV).
- **Recommendation:** Streamline automated ACH and Net-30 credit approval workflows for repeat B2B buyers to encourage larger multi-item procurement baskets.

---

## 5. Verification & Quality Assurance Summary

- **Type Safety:** `tsc --noEmit` passed with `0` errors.
- **Automated Test Suite (`vitest run`):** `6 / 6` unit and dataset-integration tests passed across `analytics.test.ts` and `dataset-integration.test.ts`.
- **Production Build (`next build --webpack`):** Compiled all 7 pages, `/api/sales`, and self-hosted `@fontsource` bundles cleanly.
- **Browser QA (`http://localhost:3100`):** Verified zero console errors and zero failed network requests (`0` 404s across 50 requests). Tested Date Range switching (`Full Dataset` -> `2026 YTD`), multi-dimension filtering, custom-date empty state, sidebar collapse/expand, product search/sort/modal (`Escape` close), regional map & city tab toggle, orders sorting/pagination/CSV export (`terraledger-orders-export-2026-12-15.csv`), Business Insights category filtering, and mobile `390x844` layout with zero horizontal overflow.

---

## 6. Visual Artifacts

- Full walkthrough video: `screenshots/terraledger-walkthrough.webm`
- Desktop screenshots (`1440x900`): `overview.png`, `overview-full.png`, `analytics.png`, `products.png`, `regions.png`, `orders.png`, `insights.png`, `settings.png`
- Mobile screenshot (`390x844`): `mobile-overview.png`
