import React from "react";
import { cn } from "@/lib/cn";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-8 w-8 shrink-0", className)}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="9" fill="#24372D" />
      <rect x="8.5" y="19" width="4.5" height="8.5" rx="1.25" fill="#F4F0E7" />
      <rect x="15.75" y="13.5" width="4.5" height="14" rx="1.25" fill="#668B70" />
      <rect x="23" y="8.5" width="4.5" height="19" rx="1.25" fill="#D9B878" />
      <path
        d="M8.5 11.5H19.5"
        stroke="#F4F0E7"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeOpacity="0.45"
      />
    </svg>
  );
}
