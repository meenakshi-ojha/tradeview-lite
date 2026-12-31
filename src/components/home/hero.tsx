"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Segmented, SymbolChart } from "@/components/chart/symbol-chart";
import { Button } from "@/components/ui/button";
import { INDEX_LABELS, INDEX_SYMBOLS } from "@/lib/symbols";

const TABS = INDEX_SYMBOLS.map((value) => ({ value, label: INDEX_LABELS[value] }));

export function Hero() {
  const [index, setIndex] = useState(INDEX_SYMBOLS[0]);
  return (
    <section className="relative overflow-hidden border-b">
      <div className="hero-grid absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[5fr_7fr] lg:py-16">
        <div className="flex flex-col items-start gap-5">
          <h1 className="text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl xl:text-6xl">
            The US stock market, <span className="whitespace-nowrap text-brand">at a glance.</span>
          </h1>
          <p className="max-w-md text-base text-muted-foreground sm:text-lg">
            Follow the NYSE and Nasdaq companies you care about, see what&apos;s moving today, and open any of them as
            a line or candlestick chart.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-11 px-5 text-base">
              <a href="#watchlist">Build your watchlist</a>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-11 px-5 text-base">
              <Link href="/markets">
                Browse US stocks <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">No sign-up. Prices in US dollars.</p>
        </div>

        <div className="min-w-0 rounded-2xl border bg-card p-4 shadow-xl sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <Segmented label="US index" options={TABS} value={index} onChange={setIndex} />
            <span className="text-xs text-muted-foreground">Simulated</span>
          </div>
          {/* Always MOCK: the indices aren't part of the free provider plan. */}
          <SymbolChart key={index} id="hero" symbol={index} mode="MOCK" height={260} defaultRange="QUARTER" />
        </div>
      </div>
    </section>
  );
}
