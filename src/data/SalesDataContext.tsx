"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  calculateCategoryMetrics,
  calculateCityMetrics,
  calculateDiscountImpact,
  calculateKpis,
  calculateMonthlyTrend,
  calculatePaymentMetrics,
  calculateProductMetrics,
  calculateRegionMetrics,
  calculateSparklineSeries,
  filterRecords,
  generateBusinessInsights,
  getBottomProducts,
  getPresetDateRange,
  getPreviousPeriodContext,
  getTopProducts,
  type SparklineSeries,
} from "@/lib/analytics";
import type {
  BusinessInsight,
  CategoryMetric,
  CategoryName,
  CityMetric,
  DataCleaningReport,
  DatePreset,
  DiscountBucketMetric,
  FilterState,
  KpiSummary,
  MonthlyPoint,
  PaymentMetric,
  PaymentMode,
  ProductMetric,
  RegionMetric,
  RegionName,
  SalesRecord,
} from "@/types/sales";

interface SalesDataContextValue {
  isLoading: boolean;
  error: string | null;
  allRecords: SalesRecord[];
  filteredRecords: SalesRecord[];
  cleaningReport: DataCleaningReport | null;
  filters: FilterState;
  availableOptions: {
    regions: RegionName[];
    categories: CategoryName[];
    products: string[];
    paymentModes: PaymentMode[];
    minDate: string;
    maxDate: string;
  };
  activeFilterCount: number;
  setDatePreset: (preset: DatePreset) => void;
  setCustomDateRange: (startDate: string, endDate: string) => void;
  toggleRegion: (region: RegionName) => void;
  toggleCategory: (category: CategoryName) => void;
  toggleProduct: (product: string) => void;
  togglePaymentMode: (mode: PaymentMode) => void;
  setSingleFilter: (partial: Partial<FilterState>) => void;
  clearAllFilters: () => void;
  reloadData: () => Promise<void>;
  kpis: KpiSummary;
  sparklines: SparklineSeries;
  monthlyTrend: MonthlyPoint[];
  categoryMetrics: CategoryMetric[];
  regionMetrics: RegionMetric[];
  cityMetrics: CityMetric[];
  productMetrics: ProductMetric[];
  top10Products: ProductMetric[];
  bottom10Products: ProductMetric[];
  paymentMetrics: PaymentMetric[];
  discountImpact: DiscountBucketMetric[];
  insights: BusinessInsight[];
}

const DEFAULT_FILTERS: FilterState = {
  datePreset: "ytd_2026",
  startDate: "2026-01-01",
  endDate: "2026-12-15",
  regions: [],
  categories: [],
  products: [],
  paymentModes: [],
};

const SalesDataContext = createContext<SalesDataContextValue | null>(null);

export function SalesDataProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [allRecords, setAllRecords] = useState<SalesRecord[]>([]);
  const [cleaningReport, setCleaningReport] =
    useState<DataCleaningReport | null>(null);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  const loadDataset = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/sales", { cache: "no-store" });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(
          body.error || `Dataset request failed (${response.status})`
        );
      }
      const data: {
        records: SalesRecord[];
        report: DataCleaningReport;
      } = await response.json();

      setAllRecords(data.records);
      setCleaningReport(data.report);

      // Initialize sensible default YTD date range anchored on actual dataset bounds
      const range = getPresetDateRange(
        "ytd_2026",
        data.report.minDate,
        data.report.maxDate
      );
      setFilters((prev) => ({
        ...prev,
        datePreset: "ytd_2026",
        startDate: range.startDate,
        endDate: range.endDate,
      }));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load sales dataset"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDataset();
  }, [loadDataset]);

  const availableOptions = useMemo(() => {
    const regions = new Set<RegionName>();
    const categories = new Set<CategoryName>();
    const products = new Set<string>();
    const paymentModes = new Set<PaymentMode>();

    for (const r of allRecords) {
      regions.add(r.region);
      categories.add(r.category);
      products.add(r.productName);
      paymentModes.add(r.paymentMode);
    }

    return {
      regions: Array.from(regions).sort(),
      categories: Array.from(categories).sort(),
      products: Array.from(products).sort(),
      paymentModes: Array.from(paymentModes).sort(),
      minDate: cleaningReport?.minDate ?? "",
      maxDate: cleaningReport?.maxDate ?? "",
    };
  }, [allRecords, cleaningReport]);

  const setDatePreset = useCallback(
    (preset: DatePreset) => {
      if (!cleaningReport) return;
      if (preset === "custom") {
        setFilters((prev) => ({ ...prev, datePreset: "custom" }));
        return;
      }
      const range = getPresetDateRange(
        preset,
        cleaningReport.minDate,
        cleaningReport.maxDate
      );
      setFilters((prev) => ({
        ...prev,
        datePreset: preset,
        startDate: range.startDate,
        endDate: range.endDate,
      }));
    },
    [cleaningReport]
  );

  const setCustomDateRange = useCallback(
    (startDate: string, endDate: string) => {
      setFilters((prev) => {
        const validStart = startDate <= endDate ? startDate : endDate;
        const validEnd = startDate <= endDate ? endDate : startDate;
        return {
          ...prev,
          datePreset: "custom",
          startDate: validStart,
          endDate: validEnd,
        };
      });
    },
    []
  );

  const toggleRegion = useCallback((region: RegionName) => {
    setFilters((prev) => ({
      ...prev,
      regions: prev.regions.includes(region)
        ? prev.regions.filter((r) => r !== region)
        : [...prev.regions, region],
    }));
  }, []);

  const toggleCategory = useCallback((category: CategoryName) => {
    setFilters((prev) => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter((c) => c !== category)
        : [...prev.categories, category],
    }));
  }, []);

  const toggleProduct = useCallback((product: string) => {
    setFilters((prev) => ({
      ...prev,
      products: prev.products.includes(product)
        ? prev.products.filter((p) => p !== product)
        : [...prev.products, product],
    }));
  }, []);

  const togglePaymentMode = useCallback((mode: PaymentMode) => {
    setFilters((prev) => ({
      ...prev,
      paymentModes: prev.paymentModes.includes(mode)
        ? prev.paymentModes.filter((m) => m !== mode)
        : [...prev.paymentModes, mode],
    }));
  }, []);

  const setSingleFilter = useCallback((partial: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...partial }));
  }, []);

  const clearAllFilters = useCallback(() => {
    if (!cleaningReport) {
      setFilters(DEFAULT_FILTERS);
      return;
    }
    const range = getPresetDateRange(
      "ytd_2026",
      cleaningReport.minDate,
      cleaningReport.maxDate
    );
    setFilters({
      datePreset: "ytd_2026",
      startDate: range.startDate,
      endDate: range.endDate,
      regions: [],
      categories: [],
      products: [],
      paymentModes: [],
    });
  }, [cleaningReport]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.datePreset !== "ytd_2026") count++;
    count += filters.regions.length;
    count += filters.categories.length;
    count += filters.products.length;
    count += filters.paymentModes.length;
    return count;
  }, [filters]);

  const filteredRecords = useMemo(
    () => filterRecords(allRecords, filters),
    [allRecords, filters]
  );

  const previousContext = useMemo(
    () =>
      getPreviousPeriodContext(
        allRecords,
        filters,
        cleaningReport?.minDate ?? ""
      ),
    [allRecords, filters, cleaningReport]
  );

  const kpis = useMemo(
    () =>
      calculateKpis(
        filteredRecords,
        previousContext.previousRecords,
        previousContext.hasPreviousWindow,
        previousContext.previousPeriodLabel
      ),
    [filteredRecords, previousContext]
  );

  const sparklines = useMemo(
    () =>
      calculateSparklineSeries(
        filteredRecords,
        filters.startDate,
        filters.endDate
      ),
    [filteredRecords, filters.startDate, filters.endDate]
  );

  const monthlyTrend = useMemo(
    () => calculateMonthlyTrend(filteredRecords),
    [filteredRecords]
  );

  const categoryMetrics = useMemo(
    () => calculateCategoryMetrics(filteredRecords),
    [filteredRecords]
  );

  const regionMetrics = useMemo(
    () => calculateRegionMetrics(filteredRecords),
    [filteredRecords]
  );

  const cityMetrics = useMemo(
    () => calculateCityMetrics(filteredRecords),
    [filteredRecords]
  );

  const productMetrics = useMemo(
    () => calculateProductMetrics(filteredRecords),
    [filteredRecords]
  );

  const top10Products = useMemo(
    () => getTopProducts(productMetrics, 10),
    [productMetrics]
  );

  const bottom10Products = useMemo(
    () => getBottomProducts(productMetrics, 10),
    [productMetrics]
  );

  const paymentMetrics = useMemo(
    () => calculatePaymentMetrics(filteredRecords),
    [filteredRecords]
  );

  const discountImpact = useMemo(
    () => calculateDiscountImpact(filteredRecords),
    [filteredRecords]
  );

  const insights = useMemo(
    () => generateBusinessInsights(filteredRecords, kpis),
    [filteredRecords, kpis]
  );

  const value: SalesDataContextValue = {
    isLoading,
    error,
    allRecords,
    filteredRecords,
    cleaningReport,
    filters,
    availableOptions,
    activeFilterCount,
    setDatePreset,
    setCustomDateRange,
    toggleRegion,
    toggleCategory,
    toggleProduct,
    togglePaymentMode,
    setSingleFilter,
    clearAllFilters,
    reloadData: loadDataset,
    kpis,
    sparklines,
    monthlyTrend,
    categoryMetrics,
    regionMetrics,
    cityMetrics,
    productMetrics,
    top10Products,
    bottom10Products,
    paymentMetrics,
    discountImpact,
    insights,
  };

  return (
    <SalesDataContext.Provider value={value}>
      {children}
    </SalesDataContext.Provider>
  );
}

export function useSalesData() {
  const ctx = useContext(SalesDataContext);
  if (!ctx) {
    throw new Error("useSalesData must be used inside SalesDataProvider");
  }
  return ctx;
}
