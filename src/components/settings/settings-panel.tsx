"use client";

import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import { useDataMode } from "@/hooks/use-data-mode";
import { useAppStore } from "@/lib/store/app-store";

function Row({ title, children, action }: { title: string; children: React.ReactNode; action: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="max-w-lg">
        <h2 className="text-base font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{children}</p>
      </div>
      <div className="shrink-0">{action}</div>
    </div>
  );
}

export function SettingsPanel() {
  const watchlist = useAppStore((s) => s.watchlist);
  const { mode: dataMode } = useDataMode();
  const resetWatchlist = useAppStore((s) => s.resetWatchlist);

  return (
    <div className="divide-y rounded-xl bg-card ring-1 ring-foreground/10">
      <Row title={`Prices: ${dataMode === "MOCK" ? "Mock" : "Real"}`} action={<ModeToggle />}>
        Mock mode is the default and simulates the US market, so there is always something to explore. Real mode shows
        US-listed stocks from Financial Modeling Prep. Its free plan allows 250 lookups a day, so prices refresh about
        once an hour and can run out until the next day.
      </Row>
      <Row
        title="Watchlist"
        action={
          <Button variant="outline" onClick={resetWatchlist}>
            Reset to default watchlist
          </Button>
        }
      >
        Currently tracking {watchlist.length} symbol{watchlist.length === 1 ? "" : "s"}:{" "}
        {watchlist.join(", ") || "none"}.
      </Row>
    </div>
  );
}
