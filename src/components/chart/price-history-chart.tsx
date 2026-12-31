"use client";

import { useState } from "react";
import { scaleLinear, scaleTime } from "@visx/scale";
import { LinePath, AreaClosed } from "@visx/shape";
import { Group } from "@visx/group";
import { LinearGradient } from "@visx/gradient";
import { ChartFrame, ChartTooltip, MARGIN, dateLabel, labelIndexes, priceDomain, tooltipDate } from "@/components/chart/chart-frame";
import { useWidth } from "@/hooks/use-width";
import { formatLevel } from "@/lib/format";

export type PricePoint = { date: Date; price: number };

export function PriceHistoryChart({
  points,
  height = 300,
  gradientId,
  label,
}: {
  points: PricePoint[];
  height?: number;
  gradientId: string;
  label: string;
}) {
  const { ref, width } = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  const innerWidth = Math.max(0, width - MARGIN.left - MARGIN.right);
  const innerHeight = height - MARGIN.top - MARGIN.bottom;
  const first = points[0];
  const last = points[points.length - 1];
  const span = last.date.getTime() - first.date.getTime();
  const color = last.price >= first.price ? "var(--up)" : "var(--down)";

  const prices = points.map((p) => p.price);
  const xScale = scaleTime({ domain: [first.date, last.date], range: [0, innerWidth] });
  const yScale = scaleLinear<number>({
    domain: priceDomain(Math.min(...prices), Math.max(...prices)),
    range: [innerHeight, 0],
  });

  const active = hover === null ? null : points[Math.min(hover, points.length - 1)];

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const time = xScale.invert(e.clientX - e.currentTarget.getBoundingClientRect().left).getTime();
    let nearest = 0;
    for (let i = 1; i < points.length; i++) {
      if (Math.abs(points[i].date.getTime() - time) < Math.abs(points[nearest].date.getTime() - time)) nearest = i;
    }
    setHover(nearest);
  };

  return (
    <div ref={ref} className="relative w-full" style={{ height }}>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={label}>
          <LinearGradient id={gradientId} from={color} to={color} fromOpacity={0.28} toOpacity={0} />
          <Group left={MARGIN.left} top={MARGIN.top}>
            <ChartFrame
              yScale={yScale}
              innerWidth={innerWidth}
              innerHeight={innerHeight}
              ticks={labelIndexes(points.length, innerWidth).map((i) => ({
                x: xScale(points[i].date),
                label: dateLabel(points[i].date, span),
              }))}
            />
            <AreaClosed data={points} x={(d) => xScale(d.date)} y={(d) => yScale(d.price)} yScale={yScale} fill={`url(#${gradientId})`} />
            <LinePath data={points} x={(d) => xScale(d.date)} y={(d) => yScale(d.price)} stroke={color} strokeWidth={2} strokeLinejoin="round" />
            {active && (
              <>
                <line x1={xScale(active.date)} x2={xScale(active.date)} y1={0} y2={innerHeight} stroke="var(--muted-foreground)" strokeDasharray="3 3" />
                <circle cx={xScale(active.date)} cy={yScale(active.price)} r={5} fill={color} stroke="var(--card)" strokeWidth={2} />
              </>
            )}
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
      {active && (
        <ChartTooltip x={xScale(active.date) + MARGIN.left} width={width}>
          <div className="text-muted-foreground">{tooltipDate(active.date, span)}</div>
          <div className="text-sm font-semibold tabular-nums">{formatLevel(active.price)}</div>
        </ChartTooltip>
      )}
    </div>
  );
}
