"use client";

import { AxisRight } from "@visx/axis";
import type { ScaleLinear } from "d3-scale";

export const MARGIN = { top: 12, right: 60, bottom: 26, left: 4 };

const label = { fill: "var(--muted-foreground)", fontSize: 11, fontFamily: "inherit" };

export function priceDomain(low: number, high: number): [number, number] {
  const pad = (high - low || high * 0.01) * 0.08;
  return [low - pad, high + pad];
}

const compact = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

// Shared by the line and candle charts: faint gridlines, prices on the right
// (where the newest value is), dates underneath.
export function ChartFrame({
  yScale,
  innerWidth,
  innerHeight,
  ticks,
}: {
  yScale: ScaleLinear<number, number>;
  innerWidth: number;
  innerHeight: number;
  ticks: { x: number; label: string }[];
}) {
  return (
    <>
      {yScale.ticks(5).map((t) => (
        <line key={t} x1={0} x2={innerWidth} y1={yScale(t)} y2={yScale(t)} stroke="var(--border)" />
      ))}
      <AxisRight
        left={innerWidth}
        scale={yScale}
        numTicks={5}
        hideAxisLine
        hideTicks
        tickFormat={(v) => compact.format(Number(v))}
        tickLabelProps={{ ...label, dx: 4, dy: 4, textAnchor: "start" }}
      />
      {ticks.map((t) => (
        <text key={t.x} x={t.x} y={innerHeight + 19} textAnchor="middle" {...label}>
          {t.label}
        </text>
      ))}
    </>
  );
}

export function dateLabel(date: Date, spanMs: number) {
  const day = 24 * 60 * 60 * 1000;
  if (spanMs <= 1.5 * day) return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  if (spanMs > 200 * day) return date.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function tooltipDate(date: Date, spanMs: number) {
  return spanMs <= 1.5 * 24 * 60 * 60 * 1000
    ? date.toLocaleString("en-US", { weekday: "short", hour: "numeric", minute: "2-digit" })
    : date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// Evenly spread label positions, kept away from the edges so none is clipped.
export function labelIndexes(count: number, width: number) {
  const wanted = Math.min(count, Math.max(2, Math.floor(width / 110)));
  return [...new Set(Array.from({ length: wanted }, (_, i) => Math.round(((i + 0.5) / wanted) * (count - 1))))];
}

export function ChartTooltip({ x, width, children }: { x: number; width: number; children: React.ReactNode }) {
  // Beside the pointer, flipping sides past the middle, so it never covers the
  // point being read.
  const left = x < width / 2 ? x + 14 : x - 14 - 144;
  return (
    <div
      className="pointer-events-none absolute top-0 w-36 rounded-md border bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-lg"
      style={{ left }}
    >
      {children}
    </div>
  );
}
