"use client";

import React, { useId } from "react";
import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { cn } from "@/lib/cn";
import type { KpiComparison } from "@/types/sales";

interface KpiCardProps {
  label: string;
  comparison: KpiComparison;
  formatter: (value: number) => string;
  previousFormatter?: (value: number) => string;
  sparkline?: number[];
  deltaSuffix?: string;
  isPercentagePointDelta?: boolean;
  subtitle?: string;
  index?: number;
}

function MiniSparkline({
  data,
  strokeColor,
}: {
  data: number[];
  strokeColor: string;
}) {
  const gradientId = useId();

  if (data.length < 2) {
    return (
      <div
        className="flex h-10 w-24 items-center justify-end text-[11px] text-ink-subtle"
        aria-hidden="true"
      >
        <span className="h-[1px] w-16 bg-border-strong" />
      </div>
    );
  }

  const width = 96;
  const height = 38;
  const pad = 3;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const coords = data.map((v, i) => {
    const x = pad + (i / (data.length - 1)) * (width - pad * 2);
    const y = height - pad - ((v - min) / range) * (height - pad * 2);
    return { x, y };
  });

  const linePath = coords
    .map((pt, i) => `${i === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${height} L${coords[0].x.toFixed(1)},${height} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-7 w-16 shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={strokeColor} stopOpacity="0.18" />
          <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradientId})`} />
      <path
        d={linePath}
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={coords[coords.length - 1].x}
        cy={coords[coords.length - 1].y}
        r="2.2"
        fill={strokeColor}
      />
    </svg>
  );
}

export function KpiCard({
  label,
  comparison,
  formatter,
  previousFormatter,
  sparkline = [],
  deltaSuffix = "vs prior",
  isPercentagePointDelta = false,
  subtitle,
  index = 0,
}: KpiCardProps) {
  const { current, previous, changePct, hasComparison } = comparison;

  const isPositive =
    hasComparison && changePct !== null && changePct > 0.05;
  const isNegative =
    hasComparison && changePct !== null && changePct < -0.05;

  const sparkColor = isNegative
    ? "#D8784B"
    : isPositive
      ? "#668B70"
      : "#24372D";

  const formattedDelta =
    changePct === null
      ? "—"
      : `${changePct > 0 ? "+" : ""}${changePct.toFixed(1)}${isPercentagePointDelta ? " pts" : "%"}`;

  const prevDisplay =
    previous !== null
      ? (previousFormatter ?? formatter)(previous)
      : null;

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.28,
        delay: index * 0.04,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group relative flex flex-col justify-between rounded-xl border border-border bg-white p-4 shadow-[0_1px_2px_rgba(36,40,36,0.04)] transition-colors hover:border-border-strong sm:p-5"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-ink-muted">
            {label}
          </p>
          {subtitle && (
            <p className="mt-0.5 text-[11px] text-ink-subtle">{subtitle}</p>
          )}
        </div>
        <MiniSparkline data={sparkline} strokeColor={sparkColor} />
      </div>

      <div className="my-2.5">
        <AnimatedNumber
          value={current}
          formatter={formatter}
          className="block whitespace-nowrap text-[22px] font-semibold leading-tight tracking-tight text-ink tabular-nums sm:text-2xl"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ivory-muted pt-2.5 text-xs">
        {hasComparison && changePct !== null ? (
          <>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums",
                isPositive && "bg-sage-tint text-[#43644B]",
                isNegative && "bg-terracotta-tint text-[#B35227]",
                !isPositive && !isNegative && "bg-ivory-muted text-ink-muted"
              )}
            >
              {isPositive && <ArrowUpRight className="h-3 w-3" />}
              {isNegative && <ArrowDownRight className="h-3 w-3" />}
              {!isPositive && !isNegative && <Minus className="h-3 w-3" />}
              {formattedDelta}
            </span>
            <span className="truncate text-[11px] text-ink-subtle tabular-nums">
              {prevDisplay ? `${prevDisplay} ${deltaSuffix}` : deltaSuffix}
            </span>
          </>
        ) : (
          <span className="text-[11px] text-ink-subtle">
            Full range baseline (no prior window)
          </span>
        )}
      </div>
    </motion.article>
  );
}
