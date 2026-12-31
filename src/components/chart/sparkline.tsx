// Shape only: no axes, no hover. Stretches to fill its box.
export function Sparkline({ values, up }: { values: number[]; up: boolean }) {
  const min = Math.min(...values);
  const span = Math.max(...values) - min || 1;
  const line = values
    .map((v, i) => `${((i / (values.length - 1)) * 100).toFixed(2)},${(36 - ((v - min) / span) * 32).toFixed(2)}`)
    .join(" ");
  const color = up ? "var(--up)" : "var(--down)";
  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="size-full" aria-hidden="true">
      <polygon points={`0,40 ${line} 100,40`} fill={color} opacity="0.12" />
      <polyline points={line} fill="none" stroke={color} strokeWidth="1.75" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
