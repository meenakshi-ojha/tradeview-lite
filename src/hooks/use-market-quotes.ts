"use client";

import { useQuery } from "@apollo/client/react";
import { GET_QUOTES } from "@/lib/graphql/queries";
import { useDataMode } from "@/hooks/use-data-mode";
import { KNOWN_SYMBOLS, REAL_MODE_SYMBOLS } from "@/lib/symbols";

export type Quote = {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  updatedAt: string;
  stale: boolean;
  error: string | null;
};

const NONE: Quote[] = [];

// One query shared by the ticker tape, heatmap, movers and Markets page, so
// Apollo sends it once. REAL mode never polls: the free provider tier has no
// batch endpoint, so each symbol is its own call.
export function useMarketQuotes() {
  const { mode, checking } = useDataMode();
  const symbols = mode === "REAL" ? REAL_MODE_SYMBOLS : KNOWN_SYMBOLS;
  const { data, loading, error } = useQuery<{ quotes: Quote[] }, { symbols: string[]; mode: string }>(GET_QUOTES, {
    variables: { symbols, mode },
    pollInterval: mode === "REAL" ? 0 : 30000,
    errorPolicy: "all",
    skip: checking, // or simulated prices would flash up before the real ones
  });
  const quotes = data?.quotes ?? NONE;
  return { quotes, priced: quotes.filter((q) => q.price > 0), symbols, mode, loading: checking || (loading && !data), error };
}
