"use client";

import { Pause, Play } from "lucide-react";
import { useState } from "react";
import { Change } from "@/components/change";
import { useMarketQuotes, type Quote } from "@/hooks/use-market-quotes";
import { formatPrice } from "@/lib/format";
import { useSymbolDialog } from "@/lib/store/symbol-dialog-store";
import { cn } from "@/lib/utils";

function Run({ quotes, copy }: { quotes: Quote[]; copy?: boolean }) {
  const open = useSymbolDialog((s) => s.open);
  return (
    <div className="flex shrink-0" aria-hidden={copy}>
      {quotes.map((q) => (
        <button
          key={q.symbol}
          tabIndex={copy ? -1 : undefined}
          onClick={() => open(q.symbol)}
          className="flex h-10 items-center gap-2 px-4 text-sm whitespace-nowrap outline-none hover:bg-muted focus-visible:bg-muted"
        >
          <span className="font-semibold">{q.symbol}</span>
          <span className="text-muted-foreground tabular-nums">{formatPrice(q.price)}</span>
          <Change value={q.changePercent} />
        </button>
      ))}
    </div>
  );
}

export function TickerTape() {
  const { priced } = useMarketQuotes();
  const [paused, setPaused] = useState(false);

  return (
    <section aria-label="US stock prices" className="flex h-10 border-b bg-card">
      <button
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? "Resume price ticker" : "Pause price ticker"}
        className="z-10 flex w-10 shrink-0 items-center justify-center border-r text-muted-foreground hover:text-foreground"
      >
        {paused ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
      </button>
      <div className="group overflow-hidden motion-reduce:overflow-x-auto">
        {priced.length > 0 && (
          <div
            className={cn(
              "flex w-max animate-ticker group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused] motion-reduce:animate-none",
              paused && "[animation-play-state:paused]"
            )}
          >
            <Run quotes={priced} />
            <Run quotes={priced} copy />
          </div>
        )}
      </div>
    </section>
  );
}
