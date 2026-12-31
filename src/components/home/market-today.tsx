"use client";

import { useState } from "react";
import { Change } from "@/components/change";
import { Segmented } from "@/components/chart/symbol-chart";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useMarketQuotes, type Quote } from "@/hooks/use-market-quotes";
import { formatPercent, formatPrice } from "@/lib/format";
import { useSymbolDialog } from "@/lib/store/symbol-dialog-store";
import { symbolName } from "@/lib/symbols";
import { cn } from "@/lib/utils";

// Stronger colour = bigger move, full strength at 3%. Mixed into the card
// colour so the label stays readable in both themes.
function tileColor(change: number) {
  const strength = 8 + Math.min(Math.abs(change) / 3, 1) * 34;
  return `color-mix(in oklab, var(${change >= 0 ? "--up" : "--down"}) ${strength.toFixed(0)}%, var(--card))`;
}

// 26 symbols with two double-size tiles fill the 8-column grid exactly.
// The 21 with real prices fill it with one.
const LARGE: Record<number, string[]> = { 26: ["AAPL", "NVDA"], 21: ["AAPL"] };

function Heatmap({ quotes, count }: { quotes: Quote[]; count: number }) {
  const open = useSymbolDialog((s) => s.open);
  const wide = count >= 16;
  return (
    <div className={cn("grid h-full auto-rows-[minmax(4.25rem,1fr)] grid-flow-dense grid-cols-4 gap-1", wide && "sm:grid-cols-8")}>
      {quotes.map((q) => {
        const large = LARGE[count]?.includes(q.symbol) ?? false;
        return (
          <button
            key={q.symbol}
            onClick={() => open(q.symbol)}
            title={symbolName(q.symbol) ?? undefined}
            style={{ backgroundColor: tileColor(q.changePercent) }}
            className={cn(
              "flex flex-col items-center justify-center rounded-md text-foreground outline-none hover:ring-2 hover:ring-foreground/40 focus-visible:ring-2 focus-visible:ring-ring",
              large && "col-span-2 row-span-2"
            )}
          >
            <span className={cn("font-semibold", large ? "text-2xl" : "text-sm")}>{q.symbol}</span>
            <span className={cn("tabular-nums", large ? "text-base" : "text-xs")}>{formatPercent(q.changePercent)}</span>
          </button>
        );
      })}
    </div>
  );
}

type Side = "UP" | "DOWN";

function Movers({ quotes }: { quotes: Quote[] }) {
  const [side, setSide] = useState<Side>("UP");
  const open = useSymbolDialog((s) => s.open);
  const rows = quotes
    .filter((q) => (side === "UP" ? q.changePercent > 0 : q.changePercent < 0))
    .sort((a, b) => (side === "UP" ? b.changePercent - a.changePercent : a.changePercent - b.changePercent))
    .slice(0, 5);

  return (
    <Card className="h-full">
      <CardContent className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold">Biggest moves</h3>
          <Segmented
            label="Direction"
            options={[
              { value: "UP", label: "Up" },
              { value: "DOWN", label: "Down" },
            ]}
            value={side}
            onChange={setSide}
          />
        </div>
        <ul>
          {rows.map((q) => (
            <li key={q.symbol} className="border-b last:border-b-0">
              <button
                onClick={() => open(q.symbol)}
                className="flex w-full items-center justify-between gap-3 rounded-sm px-1 py-2 text-left outline-none hover:bg-muted focus-visible:bg-muted"
              >
                <span className="min-w-0">
                  <span className="block font-semibold">{q.symbol}</span>
                  <span className="block truncate text-xs text-muted-foreground">{symbolName(q.symbol)}</span>
                </span>
                <span className="flex flex-col items-end">
                  <span className="tabular-nums">{formatPrice(q.price)}</span>
                  <Change value={q.changePercent} className="text-xs" />
                </span>
              </button>
            </li>
          ))}
          {rows.length === 0 && (
            <li className="py-8 text-center text-muted-foreground">Nothing is {side === "UP" ? "up" : "down"} right now.</li>
          )}
        </ul>
      </CardContent>
    </Card>
  );
}

export function MarketToday() {
  const { priced, mode, loading } = useMarketQuotes();
  const up = priced.filter((q) => q.changePercent > 0).length;

  return (
    <section aria-labelledby="market-today" className="flex flex-col gap-4">
      <div>
        <h2 id="market-today" className="text-2xl font-semibold tracking-tight">
          What&apos;s moving
        </h2>
        <p className="text-muted-foreground">
          {priced.length > 0
            ? `${up} of ${priced.length} US stocks are up ${mode === "REAL" ? "on the day" : "over the past 24 hours"}. Select one to see its chart.`
            : loading
              ? "Loading US stocks..."
              : "Prices aren't available right now."}
        </p>
      </div>
      {loading ? (
        <Skeleton className="h-80 w-full" />
      ) : priced.length > 0 ? (
        <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
          <Heatmap quotes={priced} count={priced.length} />
          <Movers quotes={priced} />
        </div>
      ) : null}
    </section>
  );
}
