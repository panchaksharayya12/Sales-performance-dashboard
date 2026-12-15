"use client";

import React, { useEffect, useState } from "react";
import { ResponsiveContainer } from "recharts";

export function SafeChartContainer({
  height = 280,
  children,
}: {
  height?: number;
  children: React.ReactElement;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        style={{ height }}
        className="w-full animate-pulse rounded-lg bg-ivory-soft"
      />
    );
  }

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        {children}
      </ResponsiveContainer>
    </div>
  );
}
