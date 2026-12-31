# TradeView Lite — Architecture

A stock watchlist dashboard: Next.js 16 (App Router) + TypeScript + Tailwind + shadcn/ui frontend, talking to a
self-hosted GraphQL BFF that wraps Financial Modeling Prep's REST API.

## System overview

```mermaid
flowchart TB
    Browser["User's Browser<br/>Loads the Next.js app, renders UI"]

    subgraph NextApp["Next.js App Router · TypeScript · Tailwind · shadcn/ui"]
        Watchlist["Watchlist<br/>TanStack Table + Virtual<br/>(virtualized, sortable rows)"]
        Chart["Price Chart<br/>visx + D3 scales<br/>(line / candlestick, range picker)"]
        Apollo["Apollo Client<br/>pollInterval: 30s in MOCK, 0 in REAL"]
    end

    BFF["GraphQL BFF<br/>Apollo Server via @as-integrations/next<br/>(same app/deployment - required for the Data Cache below to apply)"]

    FMP["Financial Modeling Prep REST API<br/>free tier: 250 calls/day, per-symbol only, no batch endpoint"]

    Browser --> NextApp
    Apollo -->|"GraphQL over HTTP"| BFF
    BFF -->|"fetch(..., { cache: 'force-cache', next: { revalidate } })"| FMP
```

Component base is shadcn/ui (Radix UI primitives + Tailwind) — the code lives in the repo (`src/components/ui/`),
not a black-box import.

## Frontend

- **Routes:** Dashboard (`/`), Markets (`/markets`), Settings (`/settings`) — shared header and footer (`src/components/layout/`), three real App Router routes, not a single page.
- **Dashboard:** price ticker, hero with a live US index chart, 26-stock heatmap and biggest moves, watchlist, sample headlines. Any tile, row or headline opens one shared detail dialog, mounted once in the layout.
- **Theme:** dark by default with a light option. An inline script applies the saved choice before first paint, so there is no flash.
- **Watchlist:** TanStack Table v9 + TanStack Virtual — virtualized, sortable grid (`src/components/watchlist/watchlist-table.tsx`).
- **Charts:** visx + D3 scales — line and candlestick views, with a date-range picker (1D/1W/1M/3M/1Y; 1D is MOCK-only), a hover crosshair and tooltip, drawn at the container's real width so labels stay readable on phones. Candlesticks are MOCK-only (see below). One `SymbolChart` serves the hero, the watchlist panel and the detail dialog; Markets cards use a plain SVG `Sparkline`.
- **State:**
  - Local: React `useState`/`useReducer`.
  - Global + persistence: Zustand with the `persist` middleware — watchlist array, selected symbol, and data mode sync to `localStorage` automatically, one mechanism for both concerns (`src/lib/store/app-store.ts`).
  - Server/async: Apollo Client's own `useQuery` + `pollInterval`, with `errorPolicy: "all"` so a transient error doesn't discard already-loaded data.
  - Form: direct Zod validation (`tickerSchema.safeParse`) for the single-field add-ticker combobox — no React Hook Form for this one field.

## Data layer — GraphQL BFF

Apollo Server is mounted via `@as-integrations/next` as an App Router Route Handler (`src/app/api/graphql/route.ts`)
— the same Next.js app/deployment, not a separate function, which is what lets the `fetch` calls below actually use
Next's Data Cache.

- **Schema** (`src/lib/graphql/schema.ts`): `DataMode` (`MOCK`/`REAL`) and `HistoryRange` (`DAY`/`WEEK`/`MONTH`/`QUARTER`/`YEAR`) enums; `quotes`, `history`, `candles` (mock-only), `news` (mock-only) and `realModeAvailable` queries. The client batches queries that start together into one HTTP request.
- **Mock source** (`src/lib/data-source.ts`): every number comes from one function, `priceAt(symbol, time)`: layered smooth noise with a shared market component, so the quote, line, candles and 24h change agree and a refresh shows the same market. No network. Simulates unknown-symbol and rate-limited states so the UI's error paths have something real to render against.
- **Real source** (`src/lib/real-data-source.ts`): Financial Modeling Prep REST API, one call per symbol (the free tier has no batch-quote endpoint). Each fetch uses `cache: "force-cache"` + `next: { revalidate }` (30 min for quotes, 12 h for history) and an 8s timeout (`AbortSignal.timeout`). Per-symbol errors map cleanly: HTTP 402 → `UNKNOWN_SYMBOL`, 429 → `RATE_LIMITED` (stale flag set), network/timeout → `FETCH_FAILED`.

## Two data modes

- **MOCK** (default everywhere): free, local, polls every 30s for a live-feeling demo.
- **REAL**: Financial Modeling Prep, free tier (250 calls/day). Client-side polling is disabled entirely in REAL mode — it fetches once per toggle or watchlist change instead of continuously, since there's no batch endpoint to amortize the cost of N tracked symbols. The ticker, heatmap and Markets page cover 8 symbols instead of 26 in REAL mode, for the same reason. The index chart and candlestick charts stay MOCK-only regardless of the toggle: FMP's free tier doesn't serve the plain index tickers this app uses internally, and its `historical-price-eod/light` endpoint has no OHLC data to build real candles from.

## Testing & CI

- **Unit** (`bun test`): ticker validation, the Zustand store's actions, and both data sources (the real one with `fetch` mocked).
- **e2e** (`@playwright/test`): dashboard, watchlist, Markets, and Settings flows — MOCK mode only, since REAL mode needs a live FMP key that's never committed.
- **Accessibility**: an axe-core audit runs as part of the e2e suite against every route in both themes, plus a no-sideways-scroll check at phone width, on every CI run.
- **CI** (`.github/workflows/ci.yml`, GitHub Actions): lint → unit tests → build → e2e + accessibility audit → `bun audit` (dependency vulnerabilities), one sequential job.

## Known scope limits

- No auth/user accounts, no database — Zustand + `localStorage` persistence only.
- No i18n.
- No SSR/RSC data-fetching pattern — GraphQL is fetched entirely client-side via Apollo from `"use client"` components, even though the app runs on Next.js.
- REAL mode has no CI coverage (by design — no FMP key is ever committed).
- US-listed companies only, priced in US dollars.
- MOCK mode runs around the clock; it does not model exchange opening hours or holidays.
