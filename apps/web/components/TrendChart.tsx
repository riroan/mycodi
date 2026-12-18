"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { BodyPoint } from "@mycodi/engine";

const md = (d: string) => `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))}`;

/**
 * 몸 기록 추이: 7일 평균은 선, 그날 기록은 점.
 * 손가락이나 마우스를 올리면 세로선과 값이 뜬다.
 */
export function TrendChart({ points, unit, label, height = 200 }: { points: BodyPoint[]; unit: string; label: string; height?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e!.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pad = { l: 40, r: 12, t: 10, b: 24 };
  const geo = useMemo(() => {
    if (!points.length || !w) return null;
    const vals = points.flatMap((p) => [p.value, p.smooth]);
    let lo = Math.min(...vals);
    let hi = Math.max(...vals);
    const span = Math.max(hi - lo, unit === "kg" ? 2 : 3);
    const mid = (hi + lo) / 2;
    lo = Math.floor(mid - span * 0.65);
    hi = Math.ceil(mid + span * 0.65);
    const t0 = Date.parse(points[0]!.date);
    const t1 = Date.parse(points.at(-1)!.date);
    const iw = w - pad.l - pad.r;
    const ih = height - pad.t - pad.b;
    const x = (d: string) => pad.l + (t1 === t0 ? iw / 2 : ((Date.parse(d) - t0) / (t1 - t0)) * iw);
    const y = (v: number) => pad.t + (1 - (v - lo) / (hi - lo)) * ih;
    const step = (hi - lo) / 3;
    const ticks = [0, 1, 2, 3].map((i) => Math.round((lo + step * i) * 10) / 10);
    return { x, y, ticks, iw };
    // pad는 상수
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, w, height, unit]);

  function onMove(clientX: number) {
    if (!geo || !box.current) return;
    const rx = clientX - box.current.getBoundingClientRect().left;
    let best = 0;
    points.forEach((p, i) => {
      if (Math.abs(geo.x(p.date) - rx) < Math.abs(geo.x(points[best]!.date) - rx)) best = i;
    });
    setHover(best);
  }

  const h = hover !== null ? points[hover] : undefined;

  return (
    <figure>
      <figcaption className="mb-2 flex items-center gap-4 text-[0.75rem] text-mute">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-4 rounded-full bg-[var(--chart)]" aria-hidden />
          7일 평균
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block size-2 rounded-full bg-mute/50" aria-hidden />
          그날 기록
        </span>
      </figcaption>
      <div
        ref={box}
        className="relative touch-pan-y select-none"
        style={{ height }}
        onPointerMove={(e) => onMove(e.clientX)}
        onPointerDown={(e) => onMove(e.clientX)}
        onPointerLeave={() => setHover(null)}
        role="img"
        aria-label={`${label} 추이. ${points.length ? `${md(points[0]!.date)}부터 ${md(points.at(-1)!.date)}까지, 최근 ${points.at(-1)!.value}${unit}` : "기록 없음"}`}
      >
        {geo && (
          <svg width={w} height={height} className="block overflow-visible">
            {geo.ticks.map((tk) => (
              <g key={tk}>
                <line x1={pad.l} x2={w - pad.r} y1={geo.y(tk)} y2={geo.y(tk)} stroke="currentColor" strokeOpacity=".08" />
                <text x={pad.l - 8} y={geo.y(tk)} dy="0.32em" textAnchor="end" className="fill-mute text-[0.6875rem] tabular-nums">
                  {tk}
                </text>
              </g>
            ))}
            <text x={pad.l} y={height - 6} className="fill-mute text-[0.6875rem]">
              {md(points[0]!.date)}
            </text>
            {points.length > 1 && (
              <text x={w - pad.r} y={height - 6} textAnchor="end" className="fill-mute text-[0.6875rem]">
                {md(points.at(-1)!.date)}
              </text>
            )}
            {points.map((p) => (
              <circle key={p.date} cx={geo.x(p.date)} cy={geo.y(p.value)} r={3.5} className="fill-mute" fillOpacity=".45" />
            ))}
            {points.length > 1 && (
              <polyline
                points={points.map((p) => `${geo.x(p.date)},${geo.y(p.smooth)}`).join(" ")}
                fill="none"
                stroke="var(--chart)"
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            )}
            {h && (
              <g>
                <line x1={geo.x(h.date)} x2={geo.x(h.date)} y1={pad.t} y2={height - pad.b} stroke="currentColor" strokeOpacity=".25" />
                <circle cx={geo.x(h.date)} cy={geo.y(h.smooth)} r={5} fill="var(--chart)" stroke="var(--card)" strokeWidth="2" />
              </g>
            )}
          </svg>
        )}
        {h && geo && (
          <div
            className="pointer-events-none absolute top-0 z-10 rounded-xl bg-ink px-2.5 py-1.5 text-[0.75rem] text-bg shadow-lg"
            style={{ left: Math.min(Math.max(geo.x(h.date) - 60, 0), w - 120), width: 120 }}
          >
            <p className="font-semibold">{md(h.date)}</p>
            <p className="tabular-nums">
              기록 {h.value}
              {unit}
            </p>
            <p className="tabular-nums opacity-80">
              7일 평균 {h.smooth}
              {unit}
            </p>
          </div>
        )}
      </div>
    </figure>
  );
}
