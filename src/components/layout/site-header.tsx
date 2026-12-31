"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoMark } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme";
import { ModeToggle } from "@/components/mode-toggle";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Dashboard" },
  { href: "/markets", label: "Markets" },
  { href: "/settings", label: "Settings" },
];

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-1 px-3 sm:gap-6 sm:px-6">
        <Link href="/" aria-label="TradeView Lite home" className="flex shrink-0 items-center gap-2.5">
          <LogoMark className="size-6 sm:size-7" />
          <span className="hidden text-base font-semibold tracking-tight md:inline">
            TradeView <span className="text-brand">Lite</span>
          </span>
        </Link>
        <nav aria-label="Main" className="flex h-full items-center gap-0.5 sm:gap-0">
          {NAV.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-full items-center border-b-2 border-transparent px-1 pt-0.5 text-[13px] transition-colors sm:px-3 sm:text-sm",
                  active ? "border-primary font-medium text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <ModeToggle compact />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
