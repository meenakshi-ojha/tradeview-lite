import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ThemeScript } from "@/components/layout/theme";
import { ModeBanner } from "@/components/mode-toggle";
import { SymbolDetailDialog } from "@/components/symbol-detail-dialog";
import { ApolloClientProvider } from "@/lib/apollo/provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "TradeView Lite: US stocks at a glance", template: "%s | TradeView Lite" },
  description:
    "Follow US stocks from the NYSE and Nasdaq: a personal watchlist, a market heatmap, and line and candlestick charts.",
};

export const viewport: Viewport = {
  themeColor: "#0a0d13",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <ThemeScript />
        <ApolloClientProvider>
          <SiteHeader />
          <ModeBanner />
          <main className="flex flex-1 flex-col">{children}</main>
          <SiteFooter />
          <SymbolDetailDialog />
        </ApolloClientProvider>
      </body>
    </html>
  );
}
