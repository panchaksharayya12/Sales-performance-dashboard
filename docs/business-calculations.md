# TerraLedger — Business Calculations & Data Cleaning Specification

This document defines the exact formulas, schema rules, and period-comparison logic implemented in `src/lib/cleaning.ts` and `src/lib/analytics.ts`. All KPI cards, charts, tables, and Business Insights consume this single unified calculation layer.

---

## 1. Synthetic Dataset Schema (`data/sales_data.csv`)

> **Disclosure:** All records in `data/sales_data.csv` are synthetic and generated deterministically by `scripts/generate-dataset.ts` for analytics demonstration purposes.

| Column | Type | Rule / Format |
| --- | --- | --- |
| `Order ID` | `string` | Identifier `TL-YYYY-NNNNN`; multiple line items may share an `Order ID` |
| `Order Date` | `YYYY-MM-DD` | ISO UTC calendar date |
| `Customer ID` | `string` | Account identifier `CUST-NNNN` |
| `Customer Name` | `string` | Synthetic full name |
| `Product Name` | `string` | Distinct catalog SKU across 24 products |
| `Category` | `enum` | `Workspace Furniture`, `Computing & Peripherals`, `Office Supplies & Paper`, `Storage & Networking` |
| `Region` | `enum` | `Northeast`, `Southeast`, `Midwest`, `Southwest`, `West` |
| `City` | `string` | One of 16 real U.S. cities mapped to its genuine `[lat, lng]` coordinate |
| `Quantity` | `integer` | Units sold (`>= 1`) |
| `Unit Price` | `decimal` | Catalog unit list price in USD (`> 0`) |
| `Sales` | `decimal` | Net line-item revenue: `round(Quantity × Unit Price × (1 - Discount), 2)` |
| `Discount` | `decimal` | Promotional discount ratio in `[0.00, 0.25]` |
| `Profit` | `decimal` | Net realized line-item profit: `round(Sales - Fulfilled Cost, 2)` |
| `Payment Mode` | `enum` | `Corporate Card`, `ACH Bank Transfer`, `Digital Wallet`, `Net-30 Invoice` |

---

## 2. Data Cleaning & Validation Pipeline (`src/lib/cleaning.ts`)

1. **Parsing:** Raw CSV content is parsed via PapaParse (`header: true, skipEmptyLines: true`).
2. **Whitespace Trimming:** All identifier, product, customer, and location fields are trimmed.
3. **Categorical Normalization:** `Category`, `Region`, and `Payment Mode` are matched case-insensitively against the canonical domain enums.
4. **Numeric & Date Validation:** Currency symbols/commas are stripped before numeric coercion. Rows missing mandatory fields, containing invalid dates, `Quantity <= 0`, `Unit Price <= 0`, `Sales < 0`, or `Discount` outside `[0, 1)` are safely dropped and counted in `DataCleaningReport`.
5. **Line-Item Deduplication:** Duplicate `(Order ID, Product Name)` pairs are prevented and logged under `duplicateLineItemsRemoved`.

---

## 3. Core KPI Formulas (`src/lib/analytics.ts`)

Let $R$ represent the active set of cleaned line-item records matching the current global filters:

- **Total Revenue**
  $$\text{Total Revenue} = \sum_{r \in R} r.\text{sales}$$

- **Total Profit**
  $$\text{Total Profit} = \sum_{r \in R} r.\text{profit}$$

- **Total Orders**
  $$\text{Total Orders} = \left| \{ r.\text{orderId} \mid r \in R \} \right|$$
  Uses distinct `Order ID` count so multi-item orders are counted once.

- **Total Quantity (Units Sold)**
  $$\text{Total Quantity} = \sum_{r \in R} r.\text{quantity}$$

- **Profit Margin**
  $$\text{Profit Margin (\%)} = \begin{cases} \frac{\text{Total Profit}}{\text{Total Revenue}} \times 100 & \text{if Total Revenue} > 0 \\ 0 & \text{otherwise} \end{cases}$$

- **Average Order Value (AOV)**
  $$\text{AOV} = \begin{cases} \frac{\text{Total Revenue}}{\text{Total Orders}} & \text{if Total Orders} > 0 \\ 0 & \text{otherwise} \end{cases}$$

- **Average Selling Price (ASP)**
  $$\text{ASP} = \begin{cases} \frac{\text{Total Revenue}}{\text{Total Quantity}} & \text{if Total Quantity} > 0 \\ 0 & \text{otherwise} \end{cases}$$

---

## 4. Period-over-Period Comparison Rules

- Given an active window `[startDate, endDate]` of length $D = \text{endDate} - \text{startDate}$ days, the comparison baseline window is `[startDate - 1 - D, startDate - 1]`, evaluated under the **same** Region, Category, Product, and Payment Mode filters.
- Percentage change is calculated as:
  $$\Delta\% = \frac{\text{Current} - \text{Previous}}{|\text{Previous}|} \times 100$$
  For `Profit Margin`, delta is reported in **percentage points** ($\text{Margin}_{\text{current}} - \text{Margin}_{\text{previous}}$).
- When `Full Dataset` is selected, or when the baseline window falls outside available dataset history (less than 85% overlap or zero prior records), `hasComparison` is `false` and no percentage change is fabricated.

---

## 5. Dimensional Aggregations & Insights

- **Category / Region / Payment Mode / Product Metrics:** Orders per dimension are counted via `Set<orderId>` so multi-item orders never double-count order volume across the same slice.
- **Discount Impact Tiers:** Line items are grouped into `0% (Full Price)`, `5% – 10%`, and `15% – 25%` to quantify margin compression accurately.
- **Business Insights (`generateBusinessInsights`):** Each insight card queries the exact calculated aggregations above, separating quantitative **Data Observations** from actionable **Business Recommendations**.
