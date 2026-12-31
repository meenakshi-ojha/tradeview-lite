"use client";

import { useQuery } from "@apollo/client/react";
import { Skeleton } from "@/components/ui/skeleton";
import { GET_NEWS } from "@/lib/graphql/queries";
import { relativeTime } from "@/lib/format";
import { useSymbolDialog } from "@/lib/store/symbol-dialog-store";
import { INDEX_LABELS } from "@/lib/symbols";

type NewsItem = {
  id: string;
  headline: string;
  source: string;
  publishedAt: string;
  relatedSymbol: string | null;
};

export function NewsPanel() {
  const { data } = useQuery<{ news: NewsItem[] }>(GET_NEWS);
  const open = useSymbolDialog((s) => s.open);

  return (
    <section aria-labelledby="news" className="flex flex-col gap-4">
      <div>
        <h2 id="news" className="text-2xl font-semibold tracking-tight">
          Market news
        </h2>
        <p className="text-muted-foreground">Sample headlines, written for this demo.</p>
      </div>
      <ul className="grid gap-px overflow-hidden rounded-xl bg-border ring-1 ring-foreground/10 sm:grid-cols-2 lg:grid-cols-3">
        {data
          ? data.news.map((item) => (
              <li key={item.id} className="flex flex-col gap-3 bg-card p-4">
                <h3 className="text-base leading-snug font-medium text-pretty">{item.headline}</h3>
                <div className="mt-auto flex min-h-7 items-center justify-between gap-3 text-xs text-muted-foreground">
                  <span>
                    {item.source}, {relativeTime(item.publishedAt)}
                  </span>
                  {item.relatedSymbol && (
                    <button
                      onClick={() => open(item.relatedSymbol!)}
                      className="shrink-0 rounded-md bg-secondary px-2 py-1 font-medium text-foreground outline-none hover:bg-primary hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {INDEX_LABELS[item.relatedSymbol] ?? item.relatedSymbol} chart
                    </button>
                  )}
                </div>
              </li>
            ))
          : Array.from({ length: 6 }, (_, i) => (
              <li key={i} className="bg-card p-4">
                <Skeleton className="h-20 w-full" />
              </li>
            ))}
      </ul>
    </section>
  );
}
