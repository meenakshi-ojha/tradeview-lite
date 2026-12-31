"use client";

import { useQuery } from "@apollo/client/react";
import { GET_REAL_MODE_AVAILABLE } from "@/lib/graphql/queries";
import { useAppStore, type DataMode } from "@/lib/store/app-store";

// The mode the visitor picked, and the one the page can actually show. Real
// needs a provider key on the server; without one the page keeps its simulated
// prices (and says so, see ModeBanner) instead of going blank.
export function useDataMode(): { mode: DataMode; requested: DataMode; checking: boolean } {
  const requested = useAppStore((s) => s.dataMode);
  const { data, loading } = useQuery<{ realModeAvailable: boolean }>(GET_REAL_MODE_AVAILABLE, {
    skip: requested !== "REAL",
  });
  const mode = requested === "REAL" && data?.realModeAvailable ? "REAL" : "MOCK";
  return { mode, requested, checking: requested === "REAL" && loading };
}
