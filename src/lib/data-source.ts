// Simulated market. Every number on the site in MOCK mode comes from one
// deterministic function, priceAt(symbol, time), so the quote, the line chart,
// the candles and the 24h change always agree with each other, and a refresh
// shows the same market instead of a new random one. The shapes match what
// real-data-source.ts returns, so the schema and resolvers don't care which
// one is behind a query.

import { INDEX_LABELS, INDEX_SYMBOLS, KNOWN_SYMBOLS } from "@/lib/symbols";

export { INDEX_LABELS, INDEX_SYMBOLS, KNOWN_SYMBOLS };

export type RawQuote = {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  updatedAt: string;
  stale: boolean;
  error: string | null;
};

export type RawPricePoint = { timestamp: string; price: number };

export type RawCandlePoint = {
  timestamp: string;
  open: number;
  high: number;
  low: number;
  close: number;
};

// base = the level the simulated price moves around, vol = how lively it is
// (1 is a typical large company, indices are much calmer).
const PROFILES: Record<string, { base: number; vol: number }> = {
  AAPL: { base: 232.5, vol: 0.9 },
  MSFT: { base: 428.1, vol: 0.85 },
  GOOGL: { base: 172.3, vol: 1 },
  AMZN: { base: 186.9, vol: 1.1 },
  NVDA: { base: 132.4, vol: 1.9 },
  TSLA: { base: 248.7, vol: 2.2 },
  META: { base: 561.2, vol: 1.3 },
  NFLX: { base: 712.8, vol: 1.3 },
  AMD: { base: 154.6, vol: 1.8 },
  AVGO: { base: 171.9, vol: 1.6 },
  ORCL: { base: 168.2, vol: 1.2 },
  CRM: { base: 288.4, vol: 1.2 },
  ADBE: { base: 505.7, vol: 1.2 },
  INTC: { base: 23.8, vol: 1.7 },
  JPM: { base: 221.3, vol: 0.8 },
  V: { base: 287.6, vol: 0.6 },
  MA: { base: 508.9, vol: 0.65 },
  BAC: { base: 42.1, vol: 0.9 },
  JNJ: { base: 161.4, vol: 0.5 },
  UNH: { base: 571.5, vol: 0.9 },
  LLY: { base: 886.2, vol: 1.2 },
  WMT: { base: 80.9, vol: 0.55 },
  KO: { base: 69.8, vol: 0.45 },
  COST: { base: 889.3, vol: 0.7 },
  DIS: { base: 96.4, vol: 0.95 },
  XOM: { base: 119.7, vol: 0.85 },
  SPX: { base: 5810.25, vol: 0.2 },
  NDX: { base: 20452.1, vol: 0.35 },
  DJI: { base: 42150.6, vol: 0.18 },
};

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// [period, size of the move]. Slow waves give a year its shape, fast ones make
// a price tick between polls.
const WAVES: Array<[number, number]> = [
  [70 * DAY, 0.12],
  [17 * DAY, 0.05],
  [4 * DAY, 0.024],
  [DAY, 0.012],
  [3 * HOUR, 0.005],
  [20 * MINUTE, 0.0014],
  [40 * SECOND, 0.0005],
];

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

// Repeatable pseudo-random value in [-1, 1] for a seed and a whole number.
function noiseAt(seed: number, n: number): number {
  let h = Math.imul(seed ^ n, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 2147483647.5 - 1;
}

function smoothNoise(seed: number, x: number): number {
  const i = Math.floor(x);
  const f = x - i;
  const eased = f * f * (3 - 2 * f);
  return noiseAt(seed, i) * (1 - eased) + noiseAt(seed, i + 1) * eased;
}

function waves(name: string, time: number): number {
  return WAVES.reduce(
    (sum, [period, size], i) => sum + size * smoothNoise(hash(`${name}:${i}`), time / period),
    0
  );
}

/** The simulated price of a known symbol at any moment. Same input, same output. */
export function priceAt(symbol: string, time: number): number {
  const { base, vol } = PROFILES[symbol];
  // Part of each move is shared, so symbols rise and fall together like a
  // real market rather than wandering independently.
  const shared = waves("MARKET", time);
  const own = waves(symbol, time);
  const isIndex = INDEX_SYMBOLS.includes(symbol);
  const move = isIndex ? shared * 2.2 + own * 0.6 : shared * 0.6 + own * 0.8;
  return base * Math.exp(vol * move);
}

const round = (n: number) => Number(n.toFixed(2));

/**
 * Also simulates the two awkward cases a real provider produces: an unknown
 * ticker, and an occasional rate-limited answer where the last price is shown
 * and marked stale instead of failing.
 */
export async function getQuoteFromSource(symbol: string, now = Date.now()): Promise<RawQuote> {
  if (!Object.hasOwn(PROFILES, symbol)) {
    return {
      symbol,
      price: 0,
      change: 0,
      changePercent: 0,
      updatedAt: new Date(now).toISOString(),
      stale: false,
      error: "UNKNOWN_SYMBOL",
    };
  }

  // Decided per symbol per 30s window rather than per request, so two parts of
  // the page never disagree about whether a quote is delayed.
  const rateLimited =
    !INDEX_SYMBOLS.includes(symbol) && noiseAt(hash(`${symbol}:limit`), Math.floor(now / (30 * SECOND))) > 0.95;

  const price = priceAt(symbol, now);
  const previous = priceAt(symbol, now - DAY);

  return {
    symbol,
    price: round(price),
    change: round(price - previous),
    changePercent: round(((price - previous) / previous) * 100),
    updatedAt: new Date(now).toISOString(),
    stale: rateLimited,
    error: rateLimited ? "RATE_LIMITED" : null,
  };
}

/** One point per day, or every 15 minutes for a one-day range. Ends at the current price. */
export async function getHistoryFromSource(symbol: string, days = 30, now = Date.now()): Promise<RawPricePoint[]> {
  if (!Object.hasOwn(PROFILES, symbol)) return [];
  const step = days === 1 ? 15 * MINUTE : DAY;
  const count = Math.round((days * DAY) / step);

  return Array.from({ length: count + 1 }, (_, i) => {
    const time = now - (count - i) * step;
    return { timestamp: new Date(time).toISOString(), price: round(priceAt(symbol, time)) };
  });
}

// Mock-only, deliberately: the free FMP endpoint this app's REAL mode uses
// (historical-price-eod/light) only returns a single close price per day,
// no open/high/low, so there is no real OHLC data to plug in here.
export async function getCandlesFromSource(symbol: string, days = 30, now = Date.now()): Promise<RawCandlePoint[]> {
  if (!Object.hasOwn(PROFILES, symbol)) return [];
  const step = days === 1 ? HOUR : DAY;
  const count = Math.round((days * DAY) / step);
  const SAMPLES = 12;

  return Array.from({ length: count }, (_, i) => {
    const end = now - (count - 1 - i) * step;
    const path = Array.from({ length: SAMPLES + 1 }, (_, s) =>
      round(priceAt(symbol, end - step + (s * step) / SAMPLES))
    );
    return {
      timestamp: new Date(end).toISOString(),
      open: path[0],
      high: Math.max(...path),
      low: Math.min(...path),
      close: path[SAMPLES],
    };
  });
}

export type MockNewsItem = {
  id: string;
  headline: string;
  source: string;
  publishedAt: string;
  relatedSymbol: string | null;
};

// Sample content. The titles are explainers rather than reports, and the
// sources are invented, so nothing here can be mistaken for a real news story
// about a real company.
const NEWS_TEMPLATES: Array<Omit<MockNewsItem, "id" | "publishedAt"> & { minutesAgo: number }> = [
  { headline: "Rate decisions, explained: why growth stocks react first", source: "Sample Wire", relatedSymbol: null, minutesAgo: 42 },
  { headline: "How services revenue changes the way investors read Apple", source: "Demo Desk", relatedSymbol: "AAPL", minutesAgo: 95 },
  { headline: "Nasdaq 100 or equal weight? What the gap between them tells you", source: "Sample Wire", relatedSymbol: "NDX", minutesAgo: 130 },
  { headline: "A short primer on data centers and the chips inside them", source: "Mock Markets", relatedSymbol: "NVDA", minutesAgo: 210 },
  { headline: "Bond yields 101: what the 10-year has to do with your stocks", source: "Demo Desk", relatedSymbol: null, minutesAgo: 300 },
  { headline: "Three numbers to look for in a cloud company's results", source: "Mock Markets", relatedSymbol: "MSFT", minutesAgo: 400 },
];

export function getMockNews(): MockNewsItem[] {
  const now = Date.now();
  return NEWS_TEMPLATES.map(({ minutesAgo, ...item }, i) => ({
    ...item,
    id: String(i),
    publishedAt: new Date(now - minutesAgo * MINUTE).toISOString(),
  }));
}
