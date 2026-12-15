"use client";

import React from "react";
import { MotionConfig } from "framer-motion";
import { AppShell } from "@/components/AppShell";
import { SalesDataProvider } from "@/data/SalesDataContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <SalesDataProvider>
        <AppShell>{children}</AppShell>
      </SalesDataProvider>
    </MotionConfig>
  );
}
