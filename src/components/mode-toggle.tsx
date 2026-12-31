"use client";

import { useQuery } from "@apollo/client/react";
import { GET_REAL_MODE_AVAILABLE } from "@/lib/graphql/queries";
import { useAppStore } from "@/lib/store/app-store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function useModeSwitch() {
  const dataMode = useAppStore((s) => s.dataMode);
  const setDataMode = useAppStore((s) => s.setDataMode);
  const next = dataMode === "MOCK" ? "Real" : "Mock";
  return { dataMode, next, toggle: () => setDataMode(dataMode === "MOCK" ? "REAL" : "MOCK") };
}

// compact = the header version: shows the current mode, a click flips it.
export function ModeToggle({ compact = false }: { compact?: boolean }) {
  const { dataMode, next, toggle } = useModeSwitch();
  const label = dataMode === "MOCK" ? "Mock data" : "Real data";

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
      <span className={cn("size-2 rounded-full", dataMode === "MOCK" ? "bg-primary" : "bg-up")} aria-hidden="true" />
      {dataMode === "MOCK" ? "Mock" : "Real"}
      <span className="hidden sm:inline">data</span>
    </Button>
  );
}

// Explains what Real mode is showing, or that this server has no provider key,
// so flipping the switch never just looks broken.
export function ModeBanner() {
  const { dataMode, toggle } = useModeSwitch();
  const { data } = useQuery<{ realModeAvailable: boolean }>(GET_REAL_MODE_AVAILABLE, { skip: dataMode !== "REAL" });
  if (dataMode !== "REAL" || !data) return null;

  return (
    <div role="status" className="border-b bg-secondary">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 text-sm sm:px-6">
        <span>
          {data.realModeAvailable
            ? "Real US stock prices from Financial Modeling Prep, refreshed about every 30 minutes. Index charts and headlines stay simulated."
            : "Real prices need a data provider key, and this server doesn't have one yet."}
        </span>
        <button onClick={toggle} className="font-medium text-brand underline-offset-4 hover:underline">
          Back to mock data
        </button>
      </div>
    </div>
  );
}
