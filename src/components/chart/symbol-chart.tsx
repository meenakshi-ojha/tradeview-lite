"use client";

import { useState } from "react";
import { useQuery } from "@apollo/client/react";
import { CandlestickChart } from "@/components/chart/candlestick-chart";
import { PriceHistoryChart } from "@/components/chart/price-history-chart";
import { Change } from "@/components/change";
import { Skeleton } from "@/components/ui/skeleton";
import { GET_CANDLES, GET_HISTORY } from "@/lib/graphql/queries";
import { formatLevel, formatPrice } from "@/lib/format";
import type { DataMode } from "@/lib/store/app-store";
import { INDEX_LABELS } from "@/lib/symbols";
import { cn } from "@/lib/utils";

type HistoryRange = "DAY" | "WEEK" | "MONTH" | "QUARTER" | "YEAR";
type ChartType = "LINE" | "CANDLE";
type PricePoint = { timestamp: string; price: number };
type CandlePoint = { timestamp: string; open: number; high: number; low: number; close: number };

const RANGES: { value: HistoryRange; label: string; long: string }[] = [
  { value: "DAY", label: "1D", long: "past day" },
  { value: "WEEK", label: "1W", long: "past week" },
  { value: "MONTH", label: "1M", long: "past month" },
  { value: "QUARTER", label: "3M", long: "past 3 months" },
  { value: "YEAR", label: "1Y", long: "past year" },
];

export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-lg bg-muted p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "h-7 rounded-md px-2.5 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
            value === o.value ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

// The one chart used by the hero, the watchlist panel and the detail dialog.
export function SymbolChart({
  id,
  symbol,
  mode,
  height,
  defaultRange = "MONTH",
}: {
  id: string;
  symbol: string;
  mode: DataMode;
  height: number;
  defaultRange?: HistoryRange;
}) {
  const [chosenRange, setRange] = useState<HistoryRange>(defaultRange);
  const [chartType, setChartType] = useState<ChartType>("LINE");
  const real = mode === "REAL";
  // The free provider tier only has one closing price per day.
  const range = real && chosenRange === "DAY" ? "WEEK" : chosenRange;
  const pollInterval = real ? 0 : 30000;

  const line = useQuery<{ history: PricePoint[] }, { symbol: string; mode: string; range: HistoryRange }>(GET_HISTORY, {
    variables: { symbol, mode, range },
    skip: chartType !== "LINE",
    pollInterval,
  });
  // Mock only: the free tier has no open/high/low, so REAL mode explains that
  // below instead of sending a query that can't succeed.
  const candle = useQuery<{ candles: CandlePoint[] }, { symbol: string; range: HistoryRange }>(GET_CANDLES, {
    variables: { symbol, range },
    skip: chartType !== "CANDLE" || real,
    pollInterval,
  });

  const active = chartType === "LINE" ? line : candle;
  const points = (line.data?.history ?? []).map((p) => ({ date: new Date(p.timestamp), price: p.price }));
  const candles = (candle.data?.candles ?? []).map((c) => ({ ...c, date: new Date(c.timestamp) }));

  const start = chartType === "LINE" ? points[0]?.price : candles[0]?.open;
  const end = chartType === "LINE" ? points.at(-1)?.price : candles.at(-1)?.close;
  const isIndex = symbol in INDEX_LABELS;
  const rangeText = RANGES.find((r) => r.value === range)!.long;
  const label = `${symbol} ${chartType === "LINE" ? "price line" : "candlestick"} chart, ${rangeText}${
    start && end ? `, from ${formatLevel(start)} to ${formatLevel(end)}` : ""
  }`;

  const message = (text: string) => (
    <div className="flex items-center justify-center px-6 text-center text-sm text-muted-foreground" style={{ height }}>
      {text}
    </div>
  );

  let body: React.ReactNode;
  if (chartType === "CANDLE" && real) {
    body = message("Candles need open, high and low prices, and the free data plan only has closing prices. Use the line chart, or switch to Mock.");
  } else if (active.error && !active.data) {
    body = message(`Couldn't load prices for ${symbol}. Try again in a moment.`);
  } else if (!active.data) {
    body = <Skeleton className="w-full" style={{ height }} />;
  } else if (chartType === "LINE" ? points.length < 2 : candles.length === 0) {
    body = message(`No price history for ${symbol} here.`);
  } else if (chartType === "LINE") {
    body = <PriceHistoryChart points={points} height={height} gradientId={`gradient-${id}`} label={label} />;
  } else {
    body = <CandlestickChart candles={candles} height={height} label={label} />;
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex min-h-9 flex-wrap items-baseline gap-x-3 gap-y-1">
        {start && end ? (
          <>
            <span className="text-3xl font-semibold tracking-tight tabular-nums">
              {isIndex ? formatLevel(end) : formatPrice(end)}
            </span>
            <Change value={((end - start) / start) * 100} className="text-sm" />
            <span className="text-sm text-muted-foreground">{rangeText}</span>
          </>
        ) : null}
      </div>
      {body}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          label="Time range"
          options={real ? RANGES.filter((r) => r.value !== "DAY") : RANGES}
          value={range}
          onChange={setRange}
        />
        <Segmented
          label="Chart type"
          options={[
            { value: "LINE", label: "Line" },
            { value: "CANDLE", label: "Candles" },
          ]}
          value={chartType}
          onChange={setChartType}
        />
      </div>
    </div>
  );
}
