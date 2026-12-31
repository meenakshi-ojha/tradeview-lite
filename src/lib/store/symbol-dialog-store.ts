"use client";

import { create } from "zustand";

// Any tile, row or headline can open the same detail dialog, which is mounted
// once in the layout. Not persisted: a dialog shouldn't reopen after a refresh.
export const useSymbolDialog = create<{
  symbol: string | null;
  open: (symbol: string) => void;
  close: () => void;
}>()((set) => ({
  symbol: null,
  open: (symbol) => set({ symbol }),
  close: () => set({ symbol: null }),
}));
