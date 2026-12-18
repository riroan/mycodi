"use client";
import { useEffect, useRef, useState } from "react";
import { fmtDuration, type SleepLog, sleepMinutes, SLEEP_TARGET } from "@mycodi/engine";
import { addDays } from "@/lib/store";

/**
 * 밤마다 잔 시간 막대. 기록 없는 밤은 바닥에 짧은 선.
 * 점선 = 권장 7시간 30분.
 */
export function SleepChart({ log, today, days = 14, height = 180 }: { log: SleepLog; today: string; days?: number; height?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(640);
  const [hover, setHover] = useState<number | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(240, Math.round(e!.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const dates = Array.from({ length: days }, (_, i) => addDays(today, i - days + 1));
  const pad = { l: 34, r: 8, t: 8, b: 22 };
  const iw = w - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const maxH = 10;
  const y = (min: number) => pad.t + ih * (1 - Math.min(min, maxH * 60) / (maxH * 60));
  const step = iw / days;
  const bw = Math.max(4, Math.min(22, step - (days > 20 ? 2 : 6)));
  const ticks = [0, 4, 6, 8, 10];
  const labelEvery = days > 20 ? 7 : days > 10 ? 2 : 1;

  const h = hover !== null ? dates[hover]! : null;
  const he = h ? log[h] : undefined;

  const pick = (clientX: number) => {
    const r = ref.current!.getBoundingClientRect();
    const i = Math.floor((clientX - r.left - pad.l) / step);
    setHover(i >= 0 && i < days ? i : null);
  };

  const recorded = dates.filter((d) => log[d]);
  const avg = recorded.length ? Math.round(recorded.reduce((a, d) => a + sleepMinutes(log[d]!), 0) / recorded.length) : 0;

  return (
    <div ref={ref} className="relative select-none">
      <svg
        width={w}
        height={height}
        role="img"
        aria-label={`최근 ${days}일 수면 시간. 기록 ${recorded.length}일${recorded.length ? `, 평균 ${fmtDuration(avg)}` : ""}`}
        onPointerMove={(e) => pick(e.clientX)}
        onPointerDown={(e) => pick(e.clientX)}
        onPointerLeave={() => setHover(null)}
        className="block touch-pan-y"
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={w - pad.r} y1={y(t * 60)} y2={y(t * 60)} stroke="var(--line)" strokeWidth={1} />
            <text x={pad.l - 6} y={y(t * 60) + 4} textAnchor="end" fontSize={11} fill="var(--mute)">
              {t}h
            </text>
          </g>
        ))}
        <line x1={pad.l} x2={w - pad.r} y1={y(SLEEP_TARGET)} y2={y(SLEEP_TARGET)} stroke="var(--mute)" strokeWidth={1} strokeDasharray="4 4" />
        {dates.map((d, i) => {
          const e = log[d];
          const cx = pad.l + step * i + step / 2;
          if (!e) return <rect key={d} x={cx - bw / 2} y={y(0) - 2} width={bw} height={2} rx={1} fill="var(--line)" />;
          const top = y(sleepMinutes(e));
          const r = Math.min(4, bw / 2);
          const bot = y(0);
          // 위쪽만 둥근 막대
          const path = `M${cx - bw / 2},${bot} V${top + r} Q${cx - bw / 2},${top} ${cx - bw / 2 + r},${top} H${cx + bw / 2 - r} Q${cx + bw / 2},${top} ${cx + bw / 2},${top + r} V${bot} Z`;
          return <path key={d} d={path} fill="var(--chart)" opacity={hover === null || hover === i ? 1 : 0.45} />;
        })}
        {dates.map((d, i) =>
          i % labelEvery === (days - 1) % labelEvery ? (
            <text key={d} x={pad.l + step * i + step / 2} y={height - 6} textAnchor="middle" fontSize={11} fill={d === today ? "var(--ink)" : "var(--mute)"}>
              {d === today ? "오늘" : `${Number(d.slice(8))}`}
            </text>
          ) : null,
        )}
      </svg>
      {h && (
        <div
          className="pointer-events-none absolute top-0 z-10 rounded-xl bg-ink px-3 py-2 text-[0.75rem] leading-snug text-bg shadow-lg"
          style={{ left: Math.min(Math.max(0, pad.l + step * hover! + step / 2 - 70), w - 140), width: 140 }}
        >
          <p className="font-semibold">{`${Number(h.slice(5, 7))}/${Number(h.slice(8))}`} 아침</p>
          {he ? (
            <>
              <p className="tabular-nums">
                {he.bed} → {he.wake}
              </p>
              <p className="tabular-nums">{fmtDuration(sleepMinutes(he))}</p>
            </>
          ) : (
            <p className="opacity-70">기록 없음</p>
          )}
        </div>
      )}
      <p className="mt-1 flex items-center gap-3 text-[0.6875rem] text-mute">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2 rounded-[2px]" style={{ background: "var(--chart)" }} />
          잔 시간
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-4 border-t border-dashed border-mute" />
          권장 7시간 30분
        </span>
      </p>
    </div>
  );
}
