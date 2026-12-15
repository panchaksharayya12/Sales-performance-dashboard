"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

interface ChartCardProps {
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  index?: number;
}

export function ChartCard({
  title,
  subtitle,
  rightSlot,
  children,
  className,
  bodyClassName,
  index = 0,
}: ChartCardProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.3,
        delay: Math.min(index * 0.05, 0.25),
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn(
        "flex flex-col rounded-xl border border-border bg-white p-4 shadow-[0_1px_2px_rgba(36,40,36,0.04)] sm:p-5",
        className
      )}
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-serif text-[17px] font-semibold leading-snug text-ink">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-xs text-ink-subtle">{subtitle}</p>
          )}
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>

      <div className={cn("min-h-[240px] w-full flex-1", bodyClassName)}>
        {children}
      </div>
    </motion.section>
  );
}

export interface TooltipRow {
  label: string;
  value: string;
  color?: string;
}

export function TerraTooltip({
  title,
  rows,
  footer,
}: {
  title: string;
  rows: TooltipRow[];
  footer?: string;
}) {
  return (
    <div className="min-w-[180px] rounded-lg border border-border-strong bg-white px-3 py-2.5 text-xs shadow-md">
      <p className="mb-1.5 border-b border-ivory-muted pb-1 font-semibold text-ink">
        {title}
      </p>
      <div className="space-y-1">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-4"
          >
            <span className="flex items-center gap-1.5 text-ink-muted">
              {row.color && (
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: row.color }}
                />
              )}
              {row.label}
            </span>
            <span className="font-semibold text-ink tabular-nums">
              {row.value}
            </span>
          </div>
        ))}
      </div>
      {footer && (
        <p className="mt-1.5 border-t border-ivory-muted pt-1 text-[10px] text-ink-subtle">
          {footer}
        </p>
      )}
    </div>
  );
}
