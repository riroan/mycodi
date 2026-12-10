"use client";

/** 작은 추이 선 (축 없음) */
export function Spark({ values, className = "h-12 min-w-0 flex-1" }: { values: number[]; className?: string }) {
  if (values.length < 2) values = [values[0] ?? 0, values[0] ?? 0];
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = Math.max(hi - lo, 1);
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 120},${4 + (1 - (v - lo) / span) * 40}`).join(" ");
  return (
    <svg viewBox="0 0 120 48" className={className} preserveAspectRatio="none" aria-hidden>
      <polyline points={pts} fill="none" stroke="var(--chart)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

