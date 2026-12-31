import { PriceChart } from "@/components/chart/price-chart";
import { Hero } from "@/components/home/hero";
import { MarketToday } from "@/components/home/market-today";
import { TickerTape } from "@/components/home/ticker-tape";
import { NewsPanel } from "@/components/news-panel";
import { StatsBar } from "@/components/stats-bar";
import { AddTickerForm } from "@/components/watchlist/add-ticker-form";
import { WatchlistTable } from "@/components/watchlist/watchlist-table";

export default function Home() {
  return (
    <>
      <TickerTape />
      <Hero />
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-14 px-4 py-12 sm:px-6">
        <MarketToday />

        <section id="watchlist" aria-labelledby="watchlist-title" className="flex scroll-mt-20 flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="watchlist-title" className="text-2xl font-semibold tracking-tight">
                Your watchlist
              </h2>
              <p className="text-muted-foreground">Saved in this browser, so it&apos;s here when you come back.</p>
            </div>
            <AddTickerForm />
          </div>
          <StatsBar />
          {/* items-start: without it, CSS Grid stretches WatchlistTable to
              match PriceChart's height, undoing its own content-sized height. */}
          <div className="grid items-start gap-4 lg:grid-cols-[2fr_3fr]">
            <WatchlistTable />
            <PriceChart />
          </div>
        </section>

        <NewsPanel />
      </div>
    </>
  );
}
