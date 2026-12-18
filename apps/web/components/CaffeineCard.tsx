"use client";
import { useEffect, useState } from "react";
import { DRINKS, SLEEP_SAFE_MG, bedMin, caffeineCurve, caffeineReport, cutoffFor, toMin, type CaffeineEntry } from "@mycodi/engine";
import { useToast } from "@/components/Toast";
import { Card, inputCls } from "@/components/ui";
import { useCaffeineLog } from "@/lib/data";
import { todayStr } from "@/lib/store";

const TONE = { good: "text-ac", meh: "text-warn", bad: "text-warn" } as const;

/** 오늘 마신 카페인이 잠들 때 얼마나 남는지 */
export function CaffeineCard({ bed, className = "" }: { bed: string; className?: string }) {
  const [log, setLog] = useCaffeineLog();
  const toast = useToast();
  const today = todayStr();
  const entries = log[today] ?? [];
  const [now, setNow] = useState<string | null>(null);
  const [t, setT] = useState("");
  useEffect(() => {
    const d = new Date();
    const hm = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    setNow(hm);
    setT(hm);
  }, []);
  const r = caffeineReport(entries, bed);
  const cutoff = cutoffFor(bed, 150, entries);
  const pastCutoff = !!(now && cutoff && toMin(now) > toMin(cutoff) && toMin(now) < bedMin(bed));

  function add(key: string) {
    const d = DRINKS.find((x) => x.key === key)!;
    const at = t || now || "12:00";
    const entry: CaffeineEntry = { t: at, key, mg: d.mg };
    setLog((l) => ({ ...l, [today]: [...(l[today] ?? []), entry].sort((a, b) => a.t.localeCompare(b.t)) }));
    // 되돌리기는 방금 넣은 한 잔만 뺀다 (그사이 더 넣은 건 남게)
    const drop = (list: CaffeineEntry[]) => {
      const i = list.findIndex((e) => e.t === entry.t && e.key === entry.key && e.mg === entry.mg);
      return i < 0 ? list : [...list.slice(0, i), ...list.slice(i + 1)];
    };
    toast(`${at} ${d.label} ${d.mg}mg 기록했어요`, { label: "되돌리기", run: () => setLog((l) => ({ ...l, [today]: drop(l[today] ?? []) })) });
  }
  function remove(i: number) {
    const e = entries[i];
    setLog((l) => ({ ...l, [today]: (l[today] ?? []).filter((_, j) => j !== i) }));
    if (e)
      toast(`${e.t} ${DRINKS.find((d) => d.key === e.key)?.label ?? "음료"} 지웠어요`, {
        label: "되돌리기",
        run: () => setLog((l) => ({ ...l, [today]: [...(l[today] ?? []), e].sort((a, b) => a.t.localeCompare(b.t)) })),
      });
  }

  // 그래프: 06시부터 잠든 뒤 1시간까지
  const from = 360;
  const to = bedMin(bed) + 60;
  const pts = caffeineCurve(entries, from, to, 15);
  const max = Math.max(200, ...pts.map((p) => p.mg));
  const W = 320;
  const H = 96;
  const x = (at: number) => ((at - from) / (to - from)) * W;
  const y = (mg: number) => H - (mg / max) * H;
  const path = pts.map((p, i) => `${i ? "L" : "M"}${x(p.at).toFixed(1)},${y(p.mg).toFixed(1)}`).join(" ");
  const area = `${path} L${W},${H} L0,${H} Z`;
  const ticks = [9, 12, 15, 18, 21].map((h) => h * 60).filter((m) => m > from && m < to);

  return (
    <Card className={className}>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <h2 className="text-[1.0625rem] font-bold">카페인 계산기</h2>
        <span className="text-[0.75rem] text-mute tabular-nums">오늘 {r.total}mg</span>
      </div>
      <p className={`text-[0.875rem] ${r.total ? TONE[r.verdict] : ""}`}>
        <b className="font-semibold">{r.text}</b>
      </p>
      <p className="mt-1 text-[0.8125rem] text-mute">
        {cutoff ? (
          <>
            {bed}에 잔다면 아메리카노 한 잔은 <b className={pastCutoff ? "text-warn" : "text-ink"}>{cutoff}</b>까지{pastCutoff ? " · 이미 지났어요, 디카페인으로" : ""}
          </>
        ) : (
          <>오늘 아메리카노 한 잔 더는 잠에 영향을 줘요 · 마신다면 디카페인으로{r.clearAt ? ` · 지금 것도 ${r.clearAt}쯤 빠져요` : ""}</>
        )}
        {r.overMax && <span className="text-warn"> · 하루 권장량 400mg 넘었어요</span>}
      </p>

      <svg viewBox={`0 0 ${W} ${H + 16}`} className="mt-3 w-full" role="img" aria-label={`시간대별 몸에 남은 카페인. 잠들 때 ${r.atBed}mg`}>
        <line x1={0} x2={W} y1={y(SLEEP_SAFE_MG)} y2={y(SLEEP_SAFE_MG)} className="stroke-line" strokeDasharray="3 3" />
        <text x={2} y={y(SLEEP_SAFE_MG) - 3} className="fill-mute text-[0.5625rem]">
          {SLEEP_SAFE_MG}mg
        </text>
        <path d={area} className="fill-ac/15" />
        <path d={path} className="stroke-ac" fill="none" strokeWidth={2} strokeLinejoin="round" />
        <line x1={x(bedMin(bed))} x2={x(bedMin(bed))} y1={0} y2={H} className="stroke-ink" strokeWidth={1.5} />
        <text x={x(bedMin(bed)) - 3} y={10} textAnchor="end" className="fill-ink text-[0.625rem] font-semibold">
          취침 {r.atBed}mg
        </text>
        {now && toMin(now) > from && (
          <line x1={x(toMin(now))} x2={x(toMin(now))} y1={0} y2={H} className="stroke-mute" strokeDasharray="2 2" />
        )}
        {ticks.map((m) => (
          <text key={m} x={x(m)} y={H + 12} textAnchor="middle" className="fill-mute text-[0.625rem]">
            {m / 60}시
          </text>
        ))}
      </svg>

      <div className="mt-3 flex items-center gap-2">
        <label className="text-[0.8125rem] text-mute" htmlFor="caf-t">
          마신 시각
        </label>
        <input id="caf-t" type="time" className={`${inputCls} !w-40`} value={t} onChange={(e) => e.target.value && setT(e.target.value)} />
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {DRINKS.map((d) => (
          <button key={d.key} onClick={() => add(d.key)} className="min-h-9 rounded-full border border-line px-3 text-[0.8125rem] hover:bg-panel">
            {d.label} <span className="text-mute tabular-nums">{d.mg}</span>
          </button>
        ))}
      </div>
      {entries.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5 text-[0.8125rem]">
          {entries.map((e, i) => (
            <li key={i} className="flex items-center gap-1 rounded-full bg-panel py-1 pl-3 pr-1">
              <span className="tabular-nums">{e.t}</span> {DRINKS.find((d) => d.key === e.key)?.label ?? "음료"}
              <button onClick={() => remove(i)} aria-label={`${e.t} ${DRINKS.find((d) => d.key === e.key)?.label ?? "음료"} 지우기`} className="grid size-7 place-items-center rounded-full text-mute hover:bg-line">
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}


