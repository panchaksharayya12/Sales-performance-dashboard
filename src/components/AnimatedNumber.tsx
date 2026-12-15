"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";

interface AnimatedNumberProps {
  value: number;
  formatter: (val: number) => string;
  className?: string;
}

export function AnimatedNumber({
  value,
  formatter,
  className,
}: AnimatedNumberProps) {
  const prefersReduced = useReducedMotion();
  const prevRef = useRef<number>(value);
  const [displayValue, setDisplayValue] = useState<number>(value);

  useEffect(() => {
    if (prefersReduced) {
      prevRef.current = value;
      setDisplayValue(value);
      return;
    }

    const from = prevRef.current;
    const controls = animate(from, value, {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayValue(latest),
      onComplete: () => {
        prevRef.current = value;
        setDisplayValue(value);
      },
    });

    return () => {
      controls.stop();
      prevRef.current = value;
    };
  }, [value, prefersReduced]);

  return (
    <span className={className}>
      {formatter(Number.isFinite(displayValue) ? displayValue : 0)}
    </span>
  );
}
