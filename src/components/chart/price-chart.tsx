"use client";

import { SymbolChart } from "@/components/chart/symbol-chart";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useDataMode } from "@/hooks/use-data-mode";
import { useAppStore } from "@/lib/store/app-store";
import { symbolName } from "@/lib/symbols";

export function PriceChart() {
  const symbol = useAppStore((s) => s.selectedSymbol);
  const { mode, checking } = useDataMode();

  if (!symbol) {
    return (
      <Card>
        <CardContent className="px-6 py-16 text-center text-muted-foreground">
          Pick a stock from your watchlist to see its chart.
        </CardContent>
      </Card>
    );
  }
  return (
    <Card>
      <CardContent className="flex flex-col gap-3 sm:px-6 sm:py-2">
        <div>
          <h3 className="text-base font-semibold">{symbol} price history</h3>
          <p className="text-muted-foreground">{symbolName(symbol) ?? "Not in this app's symbol list"}</p>
        </div>
        {checking ? (
          <Skeleton className="h-[388px] w-full" />
        ) : (
          <SymbolChart id="watchlist" symbol={symbol} mode={mode} height={300} />
        )}
      </CardContent>
    </Card>
  );
}
