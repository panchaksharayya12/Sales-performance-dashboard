"use client";

import React, { useMemo, useState } from "react";
import { geoAlbersUsa, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import usStatesAtlas from "us-atlas/states-10m.json";
import { ChartCard } from "@/charts/ChartCard";
import { useSalesData } from "@/data/SalesDataContext";
import { cn } from "@/lib/cn";
import {
  formatCurrency,
  formatNumber,
  formatPercent,
} from "@/lib/formatters";
import type { CityMetric } from "@/types/sales";

const CITY_LABEL_OFFSETS: Record<
  string,
  { dx: number; dy: number; anchor: "start" | "middle" | "end" }
> = {
  Boston: { dx: 12, dy: -6, anchor: "start" },
  "New York": { dx: 14, dy: 3, anchor: "start" },
  Philadelphia: { dx: -12, dy: 12, anchor: "end" },
  Charlotte: { dx: 10, dy: 4, anchor: "start" },
  Detroit: { dx: 0, dy: -12, anchor: "middle" },
  Dallas: { dx: 0, dy: -13, anchor: "middle" },
};

export function RegionalGeoMap({
  cities,
  index = 0,
}: {
  cities: CityMetric[];
  index?: number;
}) {
  const { filters, toggleRegion } = useSalesData();
  const [hoveredCity, setHoveredCity] = useState<CityMetric | null>(null);

  const { statePaths, projectedCities, maxRevenue } = useMemo(() => {
    const projection = geoAlbersUsa().scale(1000).translate([480, 290]);
    const pathGen = geoPath(projection);

    const topology = usStatesAtlas as unknown as Topology<{
      states: GeometryCollection;
    }>;
    const statesGeo = feature(topology, topology.objects.states);
    const paths = statesGeo.features.map((feat, idx) => ({
      id: feat.id ?? idx,
      d: pathGen(feat) ?? "",
    }));

    const maxRev = Math.max(...cities.map((c) => c.revenue), 1);

    const pts = cities
      .map((city) => {
        const coords = projection([city.lng, city.lat]);
        if (!coords) return null;
        return {
          ...city,
          x: coords[0],
          y: coords[1],
        };
      })
      .filter((c): c is CityMetric & { x: number; y: number } => c !== null);

    return {
      statePaths: paths,
      projectedCities: pts,
      maxRevenue: maxRev,
    };
  }, [cities]);

  const getMarginColor = (margin: number) => {
    if (margin >= 29) return "#668B70"; // Sage Green - strong margin
    if (margin >= 24) return "#D9B878"; // Muted Brass - healthy margin
    return "#D8784B"; // Terracotta - compressed margin
  };

  return (
    <ChartCard
      title="Geographic Revenue & Margin Footprint"
      subtitle="Genuine U.S. city coordinates scaled by revenue and colored by profit margin tier"
      index={index}
      rightSlot={
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-sage" />
            ≥ 29% Margin
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-brass" />
            24%–29%
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-terracotta" />
            &lt; 24%
          </span>
        </div>
      }
    >
      <div className="relative overflow-hidden rounded-lg border border-ivory-muted bg-ivory-soft/70">
        <svg
          viewBox="0 0 960 580"
          className="h-auto w-full"
          role="img"
          aria-label="United States regional sales bubble map"
        >
          <g>
            {statePaths.map((st) => (
              <path
                key={st.id}
                d={st.d}
                fill="#FFFFFF"
                stroke="#DFD6C6"
                strokeWidth={0.9}
              />
            ))}
          </g>

          <g>
            {projectedCities.map((city) => {
              const radius =
                7 + Math.sqrt(city.revenue / maxRevenue) * 18;
              const active =
                filters.regions.length === 0 ||
                filters.regions.includes(city.region);
              const fill = getMarginColor(city.margin);
              const isHovered = hoveredCity?.city === city.city;

              const labelPos = CITY_LABEL_OFFSETS[city.city] ?? {
                dx: 0,
                dy: radius + 13,
                anchor: "middle" as const,
              };

              return (
                <g
                  key={city.city}
                  transform={`translate(${city.x}, ${city.y})`}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredCity(city)}
                  onMouseLeave={() => setHoveredCity(null)}
                  onClick={() => toggleRegion(city.region)}
                >
                  <circle
                    r={radius}
                    fill={fill}
                    fillOpacity={active ? (isHovered ? 0.92 : 0.78) : 0.25}
                    stroke={isHovered ? "#24372D" : "#FFFFFF"}
                    strokeWidth={isHovered ? 2.5 : 1.5}
                  />
                  <text
                    x={labelPos.dx}
                    y={labelPos.dy}
                    textAnchor={labelPos.anchor}
                    className={cn(
                      "pointer-events-none select-none text-[10px] font-medium",
                      active ? "fill-ink" : "fill-ink-subtle"
                    )}
                  >
                    {city.city}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>

        {hoveredCity && (
          <div className="pointer-events-none absolute right-3 top-3 w-60 rounded-lg border border-border-strong bg-white p-3 text-xs shadow-md">
            <div className="flex items-center justify-between border-b border-ivory-muted pb-1.5">
              <span className="font-semibold text-ink">{hoveredCity.city}</span>
              <span className="rounded bg-ivory-soft px-1.5 py-0.5 text-[10px] font-medium text-forest">
                {hoveredCity.region}
              </span>
            </div>
            <dl className="mt-2 space-y-1">
              <div className="flex justify-between">
                <dt className="text-ink-muted">Revenue</dt>
                <dd className="font-semibold text-ink tabular-nums">
                  {formatCurrency(hoveredCity.revenue)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-muted">Profit</dt>
                <dd className="font-semibold text-ink tabular-nums">
                  {formatCurrency(hoveredCity.profit)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-muted">Margin</dt>
                <dd className="font-semibold text-ink tabular-nums">
                  {formatPercent(hoveredCity.margin)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-muted">Orders / Units</dt>
                <dd className="text-ink tabular-nums">
                  {formatNumber(hoveredCity.orders)} /{" "}
                  {formatNumber(hoveredCity.quantity)}
                </dd>
              </div>
            </dl>
            <p className="mt-2 border-t border-ivory-muted pt-1 text-[10px] text-ink-subtle">
              Click bubble to toggle {hoveredCity.region} filter
            </p>
          </div>
        )}
      </div>
    </ChartCard>
  );
}
