"use client";

import { useState } from "react";
import { Check, Plus, Search } from "lucide-react";
import { useQuery } from "@apollo/client/react";
import { Change } from "@/components/change";
import { Sparkline } from "@/components/chart/sparkline";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useMarketQuotes, type Quote } from "@/hooks/use-market-quotes";
import { formatPrice } from "@/lib/format";
import { GET_HISTORY } from "@/lib/graphql/queries";
import { useAppStore } from "@/lib/store/app-store";
import { useSymbolDialog } from "@/lib/store/symbol-dialog-store";
import { SECTORS, SYMBOLS, type SymbolInfo } from "@/lib/symbols";
import { cn } from "@/lib/utils";

function MarketCard({ info, quote, mode }: { info: SymbolInfo; quote: Quote; mode: string }) {
  const inWatchlist = useAppStore((s) => s.watchlist.includes(info.symbol));
  const addSymbol = useAppStore((s) => s.addSymbol);
  const open = useSymbolDialog((s) => s.open);

  // Skipped for a quote with no price - no point fetching a sparkline for a
  // symbol we know has no data.
  const { data } = useQuery<{ history: { price: number }[] }, { symbol: string; mode: string; range: string }>(
    GET_HISTORY,
    { variables: { symbol: info.symbol, mode, range: "MONTH" }, skip: quote.price === 0 }
  );
  const values = (data?.history ?? []).map((p) => p.price);

  return (
    <Card>
      <CardContent className="flex h-full flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="block text-base font-semibold">{info.symbol}</span>
            <span className="block truncate text-muted-foreground">{info.name}</span>
          </div>
          <Button
            variant={inWatchlist ? "secondary" : "outline"}
            size="sm"
            disabled={inWatchlist}
            onClick={() => addSymbol(info.symbol)}
            aria-label={inWatchlist ? `${info.symbol} already in watchlist` : `Add ${info.symbol} to watchlist`}
          >
            {inWatchlist ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
            {inWatchlist ? "Added" : "Add"}
          </Button>
        </div>
        {quote.price === 0 ? (
          <span className="text-muted-foreground">Price unavailable</span>
        ) : (
          // Separate from the Add button above: a button can't legally nest
          // inside another button, so the whole card can't be one.
          <button
            onClick={() => open(info.symbol)}
            aria-label={`Open ${info.symbol} chart`}
            className="-mx-2 -mb-2 flex flex-col gap-3 rounded-lg p-2 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex w-full items-baseline justify-between gap-2">
              <span className="text-xl font-semibold tabular-nums">{formatPrice(quote.price)}</span>
              <Change value={quote.changePercent} />
            </span>
            <span className="block h-14 w-full">
              {values.length > 1 ? (
                <Sparkline values={values} up={values[values.length - 1] >= values[0]} />
              ) : (
                <Skeleton className="size-full" />
              )}
            </span>
            <span className="text-xs text-muted-foreground">Past month</span>
          </button>
        )}
      </CardContent>
    </Card>
  );
}

const ALL = "All";

export function MarketsGrid() {
  const { quotes, symbols, mode, loading, error } = useMarketQuotes();
  const [search, setSearch] = useState("");
  const [sector, setSector] = useState<string>(ALL);

  const term = search.trim().toLowerCase();
  const bySymbol = new Map(quotes.map((q) => [q.symbol, q]));
  const visible = SYMBOLS.filter(
    (s) =>
      symbols.includes(s.symbol) &&
      (sector === ALL || s.sector === sector) &&
      (!term || s.symbol.toLowerCase().includes(term) || s.name.toLowerCase().includes(term))
  );

  if (error && quotes.length === 0) {
    return (
      <div className="rounded-xl border border-destructive/50 p-6 text-destructive">
        Couldn&apos;t load prices. Check your connection and try again.
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative md:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company or symbol"
            aria-label="Search company or symbol"
            className="h-10 bg-card pl-9"
          />
        </div>
        <div role="group" aria-label="Sector" className="flex flex-wrap gap-1.5">
          {[ALL, ...SECTORS].map((s) => (
            <button
              key={s}
              aria-pressed={sector === s}
              onClick={() => setSector(s)}
              className={cn(
                "h-8 rounded-full border px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring",
                sector === s
                  ? "border-primary bg-primary font-medium text-primary-foreground"
                  : "bg-card text-muted-foreground hover:text-foreground"
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 && (
        <p className="rounded-xl border p-10 text-center text-muted-foreground">
          No US stock here matches that. Try another name or sector.
        </p>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visible.map((info) => {
          const quote = bySymbol.get(info.symbol);
          return quote && !loading ? (
            <MarketCard key={info.symbol} info={info} quote={quote} mode={mode} />
          ) : (
            <Skeleton key={info.symbol} className="h-44 w-full rounded-xl" />
          );
        })}
      </div>
    </>
  );
}
