// Static reference data for the symbols this app knows about. Kept apart from
// data-source.ts so client components can import names and sectors without
// pulling the price generator into the browser bundle.

export type Sector = "Technology" | "Communication" | "Consumer" | "Financials" | "Healthcare" | "Energy";

export type SymbolInfo = { symbol: string; name: string; sector: Sector };

export const SYMBOLS: SymbolInfo[] = [
  { symbol: "AAPL", name: "Apple", sector: "Technology" },
  { symbol: "MSFT", name: "Microsoft", sector: "Technology" },
  { symbol: "GOOGL", name: "Alphabet", sector: "Communication" },
  { symbol: "AMZN", name: "Amazon", sector: "Consumer" },
  { symbol: "NVDA", name: "Nvidia", sector: "Technology" },
  { symbol: "TSLA", name: "Tesla", sector: "Consumer" },
  { symbol: "META", name: "Meta Platforms", sector: "Communication" },
  { symbol: "NFLX", name: "Netflix", sector: "Communication" },
  { symbol: "AMD", name: "Advanced Micro Devices", sector: "Technology" },
  { symbol: "AVGO", name: "Broadcom", sector: "Technology" },
  { symbol: "ORCL", name: "Oracle", sector: "Technology" },
  { symbol: "CRM", name: "Salesforce", sector: "Technology" },
  { symbol: "ADBE", name: "Adobe", sector: "Technology" },
  { symbol: "INTC", name: "Intel", sector: "Technology" },
  { symbol: "JPM", name: "JPMorgan Chase", sector: "Financials" },
  { symbol: "V", name: "Visa", sector: "Financials" },
  { symbol: "MA", name: "Mastercard", sector: "Financials" },
  { symbol: "BAC", name: "Bank of America", sector: "Financials" },
  { symbol: "JNJ", name: "Johnson & Johnson", sector: "Healthcare" },
  { symbol: "UNH", name: "UnitedHealth", sector: "Healthcare" },
  { symbol: "LLY", name: "Eli Lilly", sector: "Healthcare" },
  { symbol: "WMT", name: "Walmart", sector: "Consumer" },
  { symbol: "KO", name: "Coca-Cola", sector: "Consumer" },
  { symbol: "COST", name: "Costco", sector: "Consumer" },
  { symbol: "DIS", name: "Walt Disney", sector: "Communication" },
  { symbol: "XOM", name: "Exxon Mobil", sector: "Energy" },
];

export const KNOWN_SYMBOLS = SYMBOLS.map((s) => s.symbol);

// The free provider plan refuses these (HTTP 402, checked against the live API
// in January 2027), so Real mode leaves them out instead of showing blanks and
// spending a call on each.
const NOT_IN_FREE_PLAN = new Set(["AVGO", "ORCL", "CRM", "MA", "LLY"]);
export const REAL_MODE_SYMBOLS = KNOWN_SYMBOLS.filter((s) => !NOT_IN_FREE_PLAN.has(s));
export const SECTORS = [...new Set(SYMBOLS.map((s) => s.sector))];

export const INDEX_LABELS: Record<string, string> = {
  SPX: "S&P 500",
  NDX: "Nasdaq 100",
  DJI: "Dow 30",
};
export const INDEX_SYMBOLS = Object.keys(INDEX_LABELS);

const NAMES = new Map(SYMBOLS.map((s) => [s.symbol, s.name]));

export function symbolName(symbol: string): string | null {
  return INDEX_LABELS[symbol] ?? NAMES.get(symbol) ?? null;
}
