"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  CheckCircle2,
  Database,
  Globe2,
  LayoutDashboard,
  Lightbulb,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Table2,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import {
  ActiveFilterStrip,
  DateRangeControl,
  GlobalFilterControl,
} from "@/components/FilterToolbar";
import { useSalesData } from "@/data/SalesDataContext";
import { cn } from "@/lib/cn";

interface NavItem {
  href: string;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  section: "Analytics" | "Operations" | "System";
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Overview",
    subtitle: "Executive performance & margin pulse",
    icon: LayoutDashboard,
    section: "Analytics",
  },
  {
    href: "/analytics",
    label: "Sales Analytics",
    subtitle: "Interactive trend, category & discount charts",
    icon: BarChart3,
    section: "Analytics",
  },
  {
    href: "/products",
    label: "Product Performance",
    subtitle: "SKU rankings, margins & velocity matrix",
    icon: Package,
    section: "Analytics",
  },
  {
    href: "/regions",
    label: "Regional Performance",
    subtitle: "Geographic sales & city margin comparison",
    icon: Globe2,
    section: "Analytics",
  },
  {
    href: "/orders",
    label: "Orders Explorer",
    subtitle: "Searchable transaction ledger & CSV export",
    icon: Table2,
    section: "Operations",
  },
  {
    href: "/insights",
    label: "Business Insights",
    subtitle: "Calculated observations & growth actions",
    icon: Lightbulb,
    section: "Operations",
  },
  {
    href: "/settings",
    label: "Settings / About",
    subtitle: "Dataset provenance, formulas & architecture",
    icon: Settings,
    section: "System",
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { cleaningReport, isLoading, filteredRecords } = useSalesData();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const statusRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const activeNav =
    NAV_ITEMS.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
    ) ?? NAV_ITEMS[0];

  // Keyboard shortcut `[` toggles sidebar collapse like Linear
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (!isInput && e.key === "[" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        setCollapsed((c) => !c);
      }
      if (e.key === "Escape") {
        setMobileOpen(false);
        setStatusOpen(false);
        setProfileOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (statusRef.current && !statusRef.current.contains(e.target as Node)) {
        setStatusOpen(false);
      }
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const sections: Array<"Analytics" | "Operations" | "System"> = [
    "Analytics",
    "Operations",
    "System",
  ];

  const renderNavLinks = (isCollapsed: boolean) => (
    <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Main navigation">
      {sections.map((section) => {
        const items = NAV_ITEMS.filter((i) => i.section === section);
        return (
          <div key={section}>
            {!isCollapsed && (
              <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.09em] text-ink-subtle">
                {section}
              </p>
            )}
            <div className="space-y-0.5">
              {items.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={isCollapsed ? item.label : undefined}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors",
                      isCollapsed && "justify-center px-0",
                      active
                        ? "bg-forest text-white shadow-xs"
                        : "text-ink-muted hover:bg-ivory-muted/80 hover:text-ink"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0 transition-colors",
                        active
                          ? "text-brass"
                          : "text-ink-muted group-hover:text-ink"
                      )}
                    />
                    {!isCollapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen w-full bg-ivory text-ink">
      {/* Desktop Collapsible Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 72 : 248 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-ivory-soft lg:flex"
      >
        <div
          className={cn(
            "flex h-16 items-center border-b border-border px-3.5",
            collapsed ? "justify-center" : "justify-between"
          )}
        >
          <Link
            href="/"
            className="flex items-center gap-2.5 overflow-hidden"
            aria-label="TerraLedger home"
          >
            <BrandMark />
            {!collapsed && (
              <div className="min-w-0">
                <span className="block font-serif text-lg font-semibold leading-none tracking-tight text-forest">
                  TerraLedger
                </span>
                <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[0.08em] text-ink-subtle">
                  Sales Intelligence
                </span>
              </div>
            )}
          </Link>

          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              title="Collapse sidebar ([)"
              className="rounded-md p-1.5 text-ink-subtle transition-colors hover:bg-ivory-muted hover:text-ink"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {renderNavLinks(collapsed)}

        <div className="border-t border-border p-3">
          {collapsed ? (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              aria-label="Expand sidebar"
              title="Expand sidebar ([)"
              className="flex w-full items-center justify-center rounded-lg p-2 text-ink-subtle transition-colors hover:bg-ivory-muted hover:text-ink"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          ) : (
            <div className="rounded-lg border border-border bg-white px-3 py-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-forest">Ledger Store</span>
                <span className="inline-flex items-center gap-1 font-medium text-sage">
                  <span className="h-1.5 w-1.5 rounded-full bg-sage" />
                  Live CSV
                </span>
              </div>
              <p className="mt-1 text-[11px] text-ink-subtle tabular-nums">
                {cleaningReport
                  ? `${cleaningReport.validRows.toLocaleString()} verified rows`
                  : "Loading dataset..."}
              </p>
              <p className="text-[10px] text-ink-subtle">
                Synthetic commercial dataset
              </p>
            </div>
          )}
        </div>
      </motion.aside>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-ink/40 lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-ivory-soft shadow-2xl lg:hidden"
            >
              <div className="flex h-16 items-center justify-between border-b border-border px-4">
                <Link href="/" className="flex items-center gap-2.5">
                  <BrandMark />
                  <div>
                    <span className="block font-serif text-lg font-semibold leading-none text-forest">
                      TerraLedger
                    </span>
                    <span className="mt-0.5 block text-[10px] uppercase tracking-[0.08em] text-ink-subtle">
                      Sales Intelligence
                    </span>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-md p-1.5 text-ink-muted hover:bg-ivory-muted"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {renderNavLinks(false)}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 border-b border-border bg-ivory-soft">
          <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="rounded-lg border border-border bg-white p-2 text-ink hover:border-border-strong lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>

              <Link
                href="/"
                className="flex items-center gap-2 lg:hidden"
                aria-label="TerraLedger"
              >
                <BrandMark className="h-7 w-7" />
              </Link>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="hidden text-xs font-medium text-ink-subtle sm:inline">
                    TerraLedger
                  </span>
                  <span className="hidden text-xs text-border-strong sm:inline">
                    /
                  </span>
                  <h1 className="truncate font-serif text-lg font-semibold tracking-tight text-ink sm:text-xl">
                    {activeNav.label}
                  </h1>
                </div>
                <p className="hidden truncate text-xs text-ink-subtle md:block">
                  {activeNav.subtitle}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <DateRangeControl />
              <GlobalFilterControl />

              {/* Data Status Indicator */}
              <div ref={statusRef} className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => setStatusOpen((s) => !s)}
                  aria-label="Dataset status"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-white px-2.5 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:border-border-strong hover:text-ink"
                >
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full",
                      isLoading ? "bg-brass" : "bg-sage"
                    )}
                  />
                  <span className="tabular-nums">
                    {isLoading
                      ? "Loading..."
                      : `${filteredRecords.length.toLocaleString()} rows`}
                  </span>
                </button>

                <AnimatePresence>
                  {statusOpen && cleaningReport && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 z-50 mt-2 w-72 rounded-xl border border-border bg-white p-3.5 shadow-lg"
                    >
                      <div className="flex items-center gap-2 border-b border-ivory-muted pb-2">
                        <CheckCircle2 className="h-4 w-4 text-sage" />
                        <p className="text-xs font-semibold text-ink">
                          Dataset Health & Validation
                        </p>
                      </div>
                      <dl className="mt-2.5 space-y-1.5 text-xs">
                        <div className="flex justify-between">
                          <dt className="text-ink-muted">Source</dt>
                          <dd className="font-mono text-[11px] text-ink">
                            data/sales_data.csv
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-ink-muted">Validated Rows</dt>
                          <dd className="font-semibold text-ink tabular-nums">
                            {cleaningReport.validRows.toLocaleString()}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-ink-muted">Distinct Orders</dt>
                          <dd className="font-semibold text-ink tabular-nums">
                            {cleaningReport.distinctOrders.toLocaleString()}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-ink-muted">Coverage</dt>
                          <dd className="text-ink tabular-nums">
                            {cleaningReport.minDate} – {cleaningReport.maxDate}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-ink-muted">Data Type</dt>
                          <dd className="font-medium text-forest">
                            Synthetic Ledger
                          </dd>
                        </div>
                      </dl>
                      <Link
                        href="/settings"
                        onClick={() => setStatusOpen(false)}
                        className="mt-3 flex items-center justify-center gap-1.5 rounded-lg bg-ivory-soft py-1.5 text-xs font-medium text-forest transition-colors hover:bg-ivory-muted"
                      >
                        <Database className="h-3.5 w-3.5" />
                        View Data Methodology
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* User Profile Placeholder */}
              <div ref={profileRef} className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen((p) => !p)}
                  aria-label="Workspace profile menu"
                  className="flex items-center gap-2 rounded-lg border border-border bg-white px-2 py-1 text-left transition-colors hover:border-border-strong"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-forest text-[11px] font-semibold text-ivory">
                    EV
                  </span>
                  <span className="hidden text-xs font-medium text-ink xl:inline">
                    Elena Vance
                  </span>
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-border bg-white p-2 shadow-lg"
                    >
                      <div className="border-b border-ivory-muted px-2.5 py-2">
                        <p className="text-xs font-semibold text-ink">
                          Elena Vance
                        </p>
                        <p className="text-[11px] text-ink-subtle">
                          VP Revenue Operations (Demo)
                        </p>
                      </div>
                      <div className="mt-1 space-y-0.5">
                        <Link
                          href="/insights"
                          onClick={() => setProfileOpen(false)}
                          className="block rounded-lg px-2.5 py-1.5 text-xs text-ink hover:bg-ivory-soft"
                        >
                          Executive Insights
                        </Link>
                        <Link
                          href="/orders"
                          onClick={() => setProfileOpen(false)}
                          className="block rounded-lg px-2.5 py-1.5 text-xs text-ink hover:bg-ivory-soft"
                        >
                          Export Orders Ledger
                        </Link>
                        <Link
                          href="/settings"
                          onClick={() => setProfileOpen(false)}
                          className="block rounded-lg px-2.5 py-1.5 text-xs text-ink hover:bg-ivory-soft"
                        >
                          Project & Methodology
                        </Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          <AnimatePresence>
            <ActiveFilterStrip />
          </AnimatePresence>
        </header>

        {/* Page Canvas */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
