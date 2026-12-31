"use client";

import { useState } from "react";
import { scaleBand, scaleLinear } from "@visx/scale";
import { Bar, Line } from "@visx/shape";
import { Group } from "@visx/group";
import { ChartFrame, ChartTooltip, MARGIN, dateLabel, labelIndexes, priceDomain, tooltipDate } from "@/components/chart/chart-frame";
import { useWidth } from "@/hooks/use-width";
import { formatLevel } from "@/lib/format";

export type CandlePoint = { date: Date; open: number; high: number; low: number; close: number };

export function CandlestickChart({ candles, height = 300, label }: { candles: CandlePoint[]; height?: number; label: string }) {
  const { ref, width } = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  const innerWidth = Math.max(0, width - MARGIN.left - MARGIN.right);
  const innerHeight = height - MARGIN.top - MARGIN.bottom;
  const step = innerWidth / candles.length;
  const span = candles[candles.length - 1].date.getTime() - candles[0].date.getTime();

  const xScale = scaleBand({ domain: candles.map((_, i) => i), range: [0, innerWidth], padding: 0.3 });
  const yScale = scaleLinear<number>({
    domain: priceDomain(Math.min(...candles.map((c) => c.low)), Math.max(...candles.map((c) => c.high))),
    range: [innerHeight, 0],
  });
  const bandwidth = xScale.bandwidth();
  const center = (i: number) => (xScale(i) ?? 0) + bandwidth / 2;
  const index = hover === null ? null : Math.min(hover, candles.length - 1);
  const active = index === null ? null : candles[index];

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const x = e.clientX - e.currentTarget.getBoundingClientRect().left;
    setHover(Math.max(0, Math.min(candles.length - 1, Math.floor(x / step))));
  };

  return (
    <div ref={ref} className="relative w-full" style={{ height }}>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={label}>
          <Group left={MARGIN.left} top={MARGIN.top}>
            <ChartFrame
              yScale={yScale}
              innerWidth={innerWidth}
              innerHeight={innerHeight}
              ticks={labelIndexes(candles.length, innerWidth).map((i) => ({
                x: center(i),
                label: dateLabel(candles[i].date, span),
              }))}
            />
            {index !== null && <rect x={index * step} width={step} height={innerHeight} fill="var(--foreground)" opacity={0.07} />}
            {candles.map((c, i) => {
              const color = c.close >= c.open ? "var(--up)" : "var(--down)";
              const top = yScale(Math.max(c.open, c.close));
              const bottom = yScale(Math.min(c.open, c.close));
              return (
                <Group key={i} left={xScale(i) ?? 0}>
                  <Line from={{ x: bandwidth / 2, y: yScale(c.high) }} to={{ x: bandwidth / 2, y: yScale(c.low) }} stroke={color} strokeWidth={1} />
                  <Bar width={bandwidth} y={top} height={Math.max(1, bottom - top)} rx={Math.min(1.5, bandwidth / 4)} fill={color} />
                </Group>
              );
            })}
            <rect
              width={innerWidth}
              height={innerHeight}
              fill="transparent"
              style={{ touchAction: "pan-y" }}
              onPointerMove={onMove}
              onPointerDown={onMove}
              onPointerLeave={() => setHover(null)}
            />
          </Group>
        </svg>
      )}
      {active && index !== null && (
        <ChartTooltip x={center(index) + MARGIN.left} width={width}>
          <div className="text-muted-foreground">{tooltipDate(active.date, span)}</div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 tabular-nums">
            {(["open", "high", "low", "close"] as const).map((k) => (
              <div key={k} className="contents">
                <dt className="text-muted-foreground capitalize">{k}</dt>
                <dd className="text-right font-medium">{formatLevel(active[k])}</dd>
              </div>
            ))}
          </dl>
        </ChartTooltip>
      )}
    </div>
  );
}
