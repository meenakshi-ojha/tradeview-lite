import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

// The arrow and sign carry the direction too, so it never depends on colour.
export function Change({ value, className }: { value: number; className?: string }) {
  const up = value >= 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={cn("inline-flex items-center gap-0.5 font-medium tabular-nums", up ? "text-up" : "text-down", className)}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      {formatPercent(value)}
    </span>
  );
}
