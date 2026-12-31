"use client";

import { useQuery } from "@apollo/client/react";
import { Change } from "@/components/change";
import { GET_QUOTES } from "@/lib/graphql/queries";
import { useDataMode } from "@/hooks/use-data-mode";
import { useAppStore } from "@/lib/store/app-store";

type Quote = { symbol: string; price: number; changePercent: number };

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="bg-card px-4 py-3">
      <span className="block text-xs text-muted-foreground">{label}</span>
      <span className="text-xl font-semibold tabular-nums">{children}</span>
    </div>
  );
}

export function StatsBar() {
  const watchlist = useAppStore((s) => s.watchlist);
  const { mode: dataMode, checking } = useDataMode();

  // Same query + variables as WatchlistTable - Apollo dedupes this against
  // the already-active query rather than firing a second network request.
  const { data } = useQuery<{ quotes: Quote[] }, { symbols: string[]; mode: string }>(GET_QUOTES, {
    variables: { symbols: watchlist, mode: dataMode },
    pollInterval: dataMode === "REAL" ? 0 : 30000,
    skip: watchlist.length === 0 || checking,
  });

  const quotes = (data?.quotes ?? []).filter((q) => q.price > 0);
  const average = quotes.length ? quotes.reduce((sum, q) => sum + q.changePercent, 0) / quotes.length : null;

  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-border ring-1 ring-foreground/10 sm:grid-cols-4">
      <Stat label="Tracking">{watchlist.length}</Stat>
      <Stat label="Up">{quotes.filter((q) => q.changePercent > 0).length}</Stat>
      <Stat label="Down">{quotes.filter((q) => q.changePercent < 0).length}</Stat>
      <Stat label="Average change">{average === null ? "–" : <Change value={average} />}</Stat>
    </div>
  );
}
