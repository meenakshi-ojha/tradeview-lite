"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@apollo/client/react";
import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { X } from "lucide-react";
import { Change } from "@/components/change";
import type { Quote } from "@/hooks/use-market-quotes";
import { formatPrice, relativeTime } from "@/lib/format";
import { symbolName } from "@/lib/symbols";
import { GET_QUOTES } from "@/lib/graphql/queries";
import { useDataMode } from "@/hooks/use-data-mode";
import { useAppStore } from "@/lib/store/app-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const EMPTY_QUOTES: Quote[] = [];
const ROW_HEIGHT = 60;
const ROW = "grid grid-cols-[minmax(0,1fr)_auto_7rem_1.75rem] items-center gap-3 px-4";

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic },
});

const helper = createColumnHelper<typeof features, Quote>();

function errorLabel(error: string | null, real: boolean) {
  switch (error) {
    case "UNKNOWN_SYMBOL":
      return real ? "Not on free plan" : "Unknown symbol";
    case "RATE_LIMITED":
      return "Limit reached";
    case "REAL_MODE_NOT_CONFIGURED":
      return "Not set up";
    case "FETCH_FAILED":
      return "Fetch failed";
    default:
      return null;
  }
}

export function WatchlistTable() {
  const watchlist = useAppStore((s) => s.watchlist);
  const { mode: dataMode, checking } = useDataMode();
  const selectedSymbol = useAppStore((s) => s.selectedSymbol);
  const selectSymbol = useAppStore((s) => s.selectSymbol);
  const removeSymbol = useAppStore((s) => s.removeSymbol);

  // MOCK polls every 30s for a live demo feel (free, local). REAL mode has
  // no batch endpoint on the free FMP tier - N symbols = N provider calls -
  // so it fetches once per toggle/watchlist change instead of polling, to
  // avoid burning the 250-calls/day quota in minutes (see Round 7 in
  // docs/architecture.md).
  // errorPolicy: "all" - the default ("none") sets data to undefined on
  // any GraphQL error, which would blank a fully populated table over one
  // dropped poll. "all" keeps the last-good data around alongside the
  // error, so a transient failure degrades to a small banner instead of
  // wiping a working watchlist.
  const { data, loading, error } = useQuery<{ quotes: Quote[] }, { symbols: string[]; mode: string }>(GET_QUOTES, {
    variables: { symbols: watchlist, mode: dataMode },
    pollInterval: dataMode === "REAL" ? 0 : 30000,
    skip: watchlist.length === 0 || checking,
    fetchPolicy: "cache-and-network",
    errorPolicy: "all",
  });

  const quotes = data?.quotes ?? EMPTY_QUOTES;

  // Ticks once a second purely to force a re-render so "Updated Xs ago"
  // stays live between polls/refetches, not just at the moment data lands.
  const [, forceTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => forceTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const latestUpdatedAt = quotes.reduce<string | null>(
    (latest, q) => (!latest || q.updatedAt > latest ? q.updatedAt : latest),
    null
  );

  const columns = useMemo(
    () => helper.columns([
      helper.accessor("symbol", {
        header: "Symbol",
        sortFn: "alphanumeric",
        // A real button, so a row can be picked from the keyboard too. The
        // click bubbles up to the row, which does the selecting.
        cell: (ctx) => (
          <button className="block w-full min-w-0 text-left outline-none focus-visible:underline">
            <span className="block font-semibold">{ctx.getValue()}</span>
            <span className="block truncate text-xs text-muted-foreground">
              {symbolName(ctx.getValue()) ?? "US symbol"}
            </span>
          </button>
        ),
      }),
      helper.accessor("price", {
        header: "Price",
        sortFn: "basic",
        cell: (ctx) => {
          const price = ctx.getValue();
          // Keyed by price: a new value remounts the span and replays the flash.
          return (
            <span key={price} className="flash-on-change rounded-sm tabular-nums">
              {price > 0 ? formatPrice(price) : "–"}
            </span>
          );
        },
      }),
      helper.accessor("changePercent", {
        header: "Change",
        sortFn: "basic",
        cell: ({ row, getValue }) => {
          const { price, error, stale } = row.original;
          // No price means the error is the whole story. With a price it's
          // only a note next to the last known change.
          if (price === 0) return <Badge variant="secondary">{errorLabel(error, dataMode === "REAL") ?? "No price"}</Badge>;
          return (
            <span className="flex flex-col items-end">
              <Change value={getValue()} />
              {stale && <span className="text-xs text-muted-foreground">Delayed</span>}
            </span>
          );
        },
      }),
      helper.display({
        id: "remove",
        header: "",
        cell: ({ row }) => (
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground"
            aria-label={`Remove ${row.original.symbol}`}
            onClick={(e) => {
              e.stopPropagation();
              removeSymbol(row.original.symbol);
            }}
          >
            <X aria-hidden="true" />
          </Button>
        ),
      }),
    ]),
    [removeSymbol, dataMode]
  );

  const table = useTable({ features, columns, data: quotes, getRowId: (row) => row.symbol });
  const rows = table.getRowModel().rows;

  const scrollRef = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    getItemKey: (index) => rows[index].id,
    overscan: 6,
  });

  // Core #6: empty / loading / error states. Apollo already surfaces
  // loading/error per query - this is the cheap, high-value part of the
  // design the second cross-review promoted from stretch to Core.
  if (watchlist.length === 0) {
    return (
      <div className="rounded-xl border p-8 text-center text-sm text-muted-foreground">
        Your watchlist is empty. Add a US stock to get started.
      </div>
    );
  }

  if ((loading || checking) && quotes.length === 0) {
    return (
      <div className="space-y-2">
        {watchlist.map((s) => (
          <Skeleton key={s} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  // Only a hard-fail when there's nothing to show at all - if we have
  // last-good data from a prior successful poll, keep it on screen (see
  // errorPolicy: "all" above) and just flag that the latest refresh failed.
  if (error && quotes.length === 0) {
    return (
      <div className="rounded-md border border-destructive/50 p-4 text-sm text-destructive">
        Couldn&apos;t load prices. Check your connection and try again.
      </div>
    );
  }

  return (
      <div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
        {error && (
          <div className="border-b border-destructive/50 bg-destructive/5 px-3 py-1.5 text-xs text-destructive">
            Couldn&apos;t refresh. Showing the last known prices.
          </div>
        )}
        <div className={`${ROW} border-b py-2 text-xs font-medium text-muted-foreground`}>
          {table.getHeaderGroups().map((group) =>
            group.headers.map((header) => {
              const label = header.isPlaceholder ? null : <table.FlexRender header={header} />;
              const sortIndicator = { asc: " ↑", desc: " ↓" }[header.column.getIsSorted?.() as string] ?? "";

              // A non-sortable column ("Status", "") has nothing to click -
              // rendering it as a disabled <button> anyway gave axe a real,
              // correctly-flagged violation: the "remove" column's header is
              // a literal empty string, so that button had no accessible
              // name at all. Plain text for non-sortable columns instead.
              if (!header.column.getCanSort?.()) {
                return (
                  <span key={header.id} className="text-left">
                    {label}
                  </span>
                );
              }

              return (
                <button
                  key={header.id}
                  className={`hover:text-foreground ${header.column.id === "symbol" ? "text-left" : "text-right"}`}
                  onClick={header.column.getToggleSortingHandler?.()}
                >
                  {label}
                  {sortIndicator}
                </button>
              );
            })
          )}
        </div>
        {/* Height fits the actual rows (up to a 480px cap where it scrolls
            instead) - a fixed 480px regardless of row count was leaving a
            wall of empty space under a 3-row watchlist and pushing the rest
            of the page (news, etc.) further down than it needed to be. */}
        <div ref={scrollRef} style={{ height: Math.min(rows.length * ROW_HEIGHT, 480), overflow: "auto" }}>
          <div style={{ height: virtualizer.getTotalSize(), position: "relative" }}>
            {virtualizer.getVirtualItems().map((item) => {
              const row = rows[item.index];
              const isSelected = row.original.symbol === selectedSymbol;
              return (
                <div
                  key={row.id}
                  data-index={item.index}
                  onClick={() => selectSymbol(row.original.symbol)}
                  className={`absolute left-0 w-full cursor-pointer border-l-2 text-sm ${ROW} ${
                    isSelected ? "border-l-primary bg-muted" : "border-l-transparent hover:bg-muted/50"
                  }`}
                  style={{ height: ROW_HEIGHT, transform: `translateY(${item.start}px)` }}
                >
                  {row.getAllCells().map((cell) => (
                    <span key={cell.id} className={cell.column.id === "symbol" ? "min-w-0" : "text-right"}>
                      <table.FlexRender cell={cell} />
                    </span>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
        {latestUpdatedAt && (
          <div className="border-t px-4 py-2 text-xs text-muted-foreground">
            Updated {relativeTime(latestUpdatedAt)}
            {dataMode === "MOCK" && ", refreshes every 30 seconds"}
          </div>
        )}
      </div>
  );
}
