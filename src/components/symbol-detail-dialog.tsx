"use client";

import { Check, Plus } from "lucide-react";
import { SymbolChart } from "@/components/chart/symbol-chart";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useDataMode } from "@/hooks/use-data-mode";
import { useAppStore } from "@/lib/store/app-store";
import { useSymbolDialog } from "@/lib/store/symbol-dialog-store";
import { INDEX_LABELS, symbolName } from "@/lib/symbols";

export function SymbolDetailDialog() {
  const symbol = useSymbolDialog((s) => s.symbol);
  const close = useSymbolDialog((s) => s.close);
  const { mode: dataMode } = useDataMode();
  const watchlist = useAppStore((s) => s.watchlist);
  const addSymbol = useAppStore((s) => s.addSymbol);

  // Indices are always simulated, so opening one in Real mode must not send a
  // provider call for it.
  const isIndex = symbol !== null && symbol in INDEX_LABELS;
  const added = symbol !== null && watchlist.includes(symbol);

  return (
    <Dialog open={symbol !== null} onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-3xl sm:p-6">
        {symbol && (
          <>
            <DialogHeader className="flex flex-row flex-wrap items-start justify-between gap-3 pr-10">
              <div>
                <DialogTitle className="text-lg">
                  {isIndex ? INDEX_LABELS[symbol] : symbol} price history
                </DialogTitle>
                <DialogDescription>{isIndex ? "US index, simulated" : symbolName(symbol)}</DialogDescription>
              </div>
              {!isIndex && (
                <Button variant={added ? "secondary" : "default"} disabled={added} onClick={() => addSymbol(symbol)}>
                  {added ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
                  {added ? "In your watchlist" : "Add to watchlist"}
                </Button>
              )}
            </DialogHeader>
            <SymbolChart key={symbol} id="dialog" symbol={symbol} mode={isIndex ? "MOCK" : dataMode} height={320} />
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
