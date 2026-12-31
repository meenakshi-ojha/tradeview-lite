import type { Metadata } from "next";
import { MarketsGrid } from "@/components/markets/markets-grid";

export const metadata: Metadata = { title: "Markets" };

export default function MarketsPage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Markets</h1>
        <p className="text-muted-foreground">
          Large US companies listed on the NYSE and Nasdaq, priced in US dollars. Add any of them to your watchlist.
        </p>
      </div>
      <MarketsGrid />
    </div>
  );
}
