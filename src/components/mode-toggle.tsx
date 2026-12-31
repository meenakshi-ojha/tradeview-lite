"use client";

import { useDataMode } from "@/hooks/use-data-mode";
import { useAppStore } from "@/lib/store/app-store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function useModeSwitch() {
  const { mode, requested, checking } = useDataMode();
  const setDataMode = useAppStore((s) => s.setDataMode);
  return {
    mode,
    requested,
    checking,
    next: requested === "MOCK" ? "Real" : "Mock",
    toggle: () => setDataMode(requested === "MOCK" ? "REAL" : "MOCK"),
  };
}

// compact = the header version: shows the current mode, a click flips it.
export function ModeToggle({ compact = false }: { compact?: boolean }) {
  const { mode, next, toggle } = useModeSwitch();
  const label = mode === "MOCK" ? "Mock data" : "Real data";

  if (!compact) {
    return (
      <Button variant="outline" onClick={toggle}>
        Switch to {next}
      </Button>
    );
  }
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={toggle}
      aria-label={`${label}. Switch to ${next}`}
      title={`Switch to ${next} data`}
      className="rounded-full"
    >
      <span className={cn("size-2 rounded-full", mode === "MOCK" ? "bg-primary" : "bg-up")} aria-hidden="true" />
      {/* The narrowest phones keep just the dot; the button's label still says it. */}
      <span className="max-[350px]:hidden">{mode === "MOCK" ? "Mock" : "Real"}</span>
      <span className="hidden sm:inline">data</span>
    </Button>
  );
}

// Explains what Real mode is showing, or that this server has no provider key,
// so flipping the switch never just looks broken.
export function ModeBanner() {
  const { mode, requested, checking, toggle } = useModeSwitch();
  if (requested !== "REAL" || checking) return null;

  return (
    <div role="status" className="border-b bg-secondary">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 text-sm sm:px-6">
        <span>
          {mode === "REAL"
            ? "Real US stock prices from Financial Modeling Prep, refreshed about once an hour. Index charts and headlines stay simulated."
            : "Real prices aren't connected on this site yet, so you're still seeing the simulated market."}
        </span>
        <button onClick={toggle} className="font-medium text-brand underline-offset-4 hover:underline">
          {mode === "REAL" ? "Back to mock data" : "Got it"}
        </button>
      </div>
    </div>
  );
}
