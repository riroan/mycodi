"use client";
import { useMemo, useState } from "react";
import { FormGuideBox } from "./FormGuide";
import {
  alternativesFor,
  fmtKg,
  fmtPlate,
  formatSets,
  liftHistory,
  liftKind,
  nextTarget,
  platesFor,
  prsOn,
  stepFor,
  usesBarbell,
  warmupSets,
  type LiftLog,
  type SetEntry,
} from "@mycodi/engine";
import { Button } from "@/components/ui";
import { RestTimer, type Rest } from "@/components/RestTimer";

const TONE: Record<string, { icon: string; cls: string }> = {
  up: { icon: "M12 19V5M5 12l7-7 7 7", cls: "bg-acbg text-ac" },
  same: { icon: "M5 12h14", cls: "bg-panel text-ink" },
  down: { icon: "M12 5v14M5 12l7 7 7-7", cls: "bg-panel text-warn" },
  start: { icon: "M12 5v14M5 12h14", cls: "bg-panel text-ink" },
};

const PLATE_H: Record<number, number> = { 25: 44, 20: 44, 15: 38, 10: 32, 5: 24, 2.5: 18, 1.25: 14 };

/** 바(20kg) 한쪽에 끼울 원판 그림 */
function Plates({ total }: { total: number }) {
  const { side, rest } = platesFor(total);
  return (
    <div className="mt-3 flex items-center gap-3 rounded-2xl bg-panel px-3.5 py-2.5">
      <div className="flex h-11 shrink-0 items-center" aria-hidden>
        <span className="h-2 w-6 rounded-l-full bg-mute/60" />
        <span className="h-3 w-1.5 rounded-sm bg-mute/80" />
        {side.map((p, i) => (
          <span key={i} className="ml-0.5 w-2.5 rounded-[3px] bg-ink" style={{ height: PLATE_H[p] ?? 14, opacity: p >= 20 ? 1 : p >= 10 ? 0.8 : 0.6 }} />
        ))}
        <span className="h-2 w-4 rounded-r-full bg-mute/60" />
      </div>
      <p className="min-w-0 text-[0.8125rem] leading-snug tabular-nums">
        {side.length ? (
          <>
            <span className="text-mute">한쪽 </span>
            <b>{side.map(fmtPlate).join(" + ")}kg</b>
          </>
        ) : (
          <span className="text-mute">빈 바 20kg</span>
        )}
        {rest > 0 && <span className="block text-[0.75rem] text-mute">{fmtKg(rest)}kg는 원판으로 못 맞춰요</span>}
      </p>
    </div>
  );
}

function Stepper({
  label,
  value,
  step,
  unit,
  integer,
  onChange,
}: {
  label: string;
  value: number;
  step: number;
  unit: string;
  integer?: boolean;
  onChange: (v: number) => void;
}) {
  // 입력 중엔 글자 그대로 둔다 ("22." 처럼 소수점까지만 친 상태를 지우지 않게)
  const [text, setText] = useState<string | null>(null);
  const btn =
    "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-panel text-[1.375rem] font-medium active:scale-95 transition";
  return (
    <div className="min-w-0 flex-1">
      <p className="mb-1.5 text-[0.8125rem] text-mute">{label}</p>
      <div className="flex items-center gap-1.5">
        <button type="button" className={btn} onClick={() => onChange(Math.max(0, +(value - step).toFixed(2)))} aria-label={`${label} ${step} 줄이기`}>
          −
        </button>
        <div className="relative min-w-0 flex-1">
          <input
            inputMode={integer ? "numeric" : "decimal"}
            value={text ?? (Number.isFinite(value) ? fmtKg(value) : "")}
            onChange={(e) => {
              // 반복·시간 칸은 정수만 (8.5회를 넣으면 9로 저장되던 것)
              const t = integer ? e.target.value.replace(/\D/g, "") : e.target.value.replace(",", ".").replace(/[^\d.]/g, "");
              setText(t);
              const n = parseFloat(t);
              if (Number.isFinite(n)) onChange(Math.max(0, n));
              else if (t === "") onChange(0);
            }}
            onBlur={() => setText(null)}
            aria-label={label}
            className="h-12 w-full rounded-2xl border border-line bg-card pr-7 text-center text-[1.25rem] font-semibold tabular-nums outline-none focus:border-ac"
          />
          <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[0.75rem] text-mute">{unit}</span>
        </div>
        <button type="button" className={btn} onClick={() => onChange(+(value + step).toFixed(2))} aria-label={`${label} ${step} 늘리기`}>
          +
        </button>
      </div>
    </div>
  );
}

/** 한 종목의 세트 기록 — 목표 안내, 입력, 오늘 기록, 지난 기록 */
export function LiftSheet({
  name,
  plan,
  date,
  log,
  setLog,
  onPR,
  rest = null,
  onRest,
  restSec,
  orig,
  onSwap,
}: {
  name: string;
  plan: { sets: number; reps: string };
  date: string;
  log: LiftLog;
  setLog: (fn: (l: LiftLog) => LiftLog) => void;
  onPR?: (text: string) => void;
  rest?: Rest | null;
  onRest?: (r: Rest | null) => void;
  /** 세트를 기록하면 시작할 휴식 시간 (초) */
  restSec?: number;
  /** 계획에서 바꾸기 전 종목 */
  orig?: string;
  /** 다른 종목으로 바꾸기 (null = 원래대로) */
  onSwap?: (to: string | null) => void;
}) {
  const kind = liftKind(name);
  const target = useMemo(() => nextTarget(log, name, plan, date), [log, name, plan, date]);
  const history = useMemo(() => liftHistory(log, name).filter((s) => s.date < date).slice(-6).reverse(), [log, name, date]);
  const sets = log[date]?.[name] ?? [];
  const lastSet = sets[sets.length - 1];
  const [w, setW] = useState(lastSet?.w ?? target.weight ?? (kind === "weight" ? 20 : 0));
  const [r, setR] = useState(lastSet?.r ?? target.reps);
  const unit = kind === "time" ? "초" : "회";
  const tone = TONE[target.tone]!;
  const scoreOf = (h: (typeof history)[number]) => (kind === "weight" ? h.best : Math.max(...h.sets.map((s) => s.r)));
  const scores = history.map(scoreOf);
  const hiS = Math.max(1, ...scores);
  const loS = Math.min(hiS, ...scores);
  // 막대는 기록들 사이 차이가 보이도록 최저~최고 범위로 그린다 (최저 = 35%)
  const barPct = (v: number) => (hiS === loS ? 100 : 35 + (65 * (v - loS)) / (hiS - loS));

  function add() {
    if (r <= 0) return;
    const entry: SetEntry = { w: kind === "weight" ? w : 0, r };
    const withSet = (l: LiftLog): LiftLog => {
      const day = { ...(l[date] ?? {}) };
      day[name] = [...(day[name] ?? []), entry];
      return { ...l, [date]: day };
    };
    const before = prsOn(log, date).some((p) => p.name === name);
    if (!before && onPR && prsOn(withSet(log), date).some((p) => p.name === name)) onPR(`${name} 최고 기록 경신!`);
    setLog(withSet);
    if (onRest && restSec) onRest({ end: Date.now() + restSec * 1000, total: restSec, name });
  }

  function remove(i: number) {
    setLog((l) => {
      const day = { ...(l[date] ?? {}) };
      const list = (day[name] ?? []).filter((_, j) => j !== i);
      if (list.length) day[name] = list;
      else delete day[name];
      const next = { ...l };
      if (Object.keys(day).length) next[date] = day;
      else delete next[date];
      return next;
    });
  }

  return (
    <div>
      <div className={`flex gap-2.5 rounded-2xl p-3.5 ${tone.cls}`}>
        <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d={tone.icon} />
        </svg>
        <div className="min-w-0">
          <p className="text-[0.9375rem] font-semibold leading-snug">{target.text}</p>
          {target.last && (
            <p className="mt-0.5 text-[0.8125rem] text-mute">
              지난번 {target.lastDate?.slice(5).replace("-", "/")} · {target.last}
            </p>
          )}
        </div>
      </div>

      <FormGuideBox name={name} />

      {onRest && rest && (
        <div className="mt-3">
          <RestTimer rest={rest} onChange={onRest} />
        </div>
      )}

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        {kind === "weight" && <Stepper label="무게" value={w} step={stepFor(name)} unit="kg" onChange={setW} />}
        <Stepper label={kind === "time" ? "시간" : "반복"} value={r} step={kind === "time" ? 5 : 1} unit={unit} integer onChange={(v) => setR(Math.round(v))} />
      </div>
      {kind === "weight" && usesBarbell(name) && <Plates total={w} />}
      {kind === "weight" && sets.length === 0 && warmupSets(w, usesBarbell(name)).length > 0 && (
        <div className="mt-3 rounded-2xl border border-dashed border-line px-3.5 py-2.5">
          <p className="mt-0.5 text-[0.875rem] tabular-nums">
            {warmupSets(w, usesBarbell(name))
              .map((x) => `${fmtKg(x.w)}kg×${x.r}`)
              .join("  →  ")}
          </p>
        </div>
      )}
      <Button variant="accent" className="mt-3 w-full" onClick={add} disabled={r <= 0}>
        {r <= 0 ? `${kind === "time" ? "시간" : "반복 수"}을 넣어 주세요` : `${sets.length + 1}세트 기록`}
      </Button>

      <div className="mt-5">
        <div className="mb-1.5 flex items-baseline justify-between">
          <h3 className="text-[0.9375rem] font-bold">이번 기록</h3>
          <span className={`text-[0.8125rem] tabular-nums ${sets.length >= plan.sets ? "font-semibold text-ac" : "text-mute"}`}>
            {sets.length}/{plan.sets}세트
          </span>
        </div>
        {sets.length === 0 ? (
          <p className="rounded-2xl bg-panel p-3 text-[0.875rem] text-mute">세트를 마칠 때마다 눌러 기록하세요. 목표는 {plan.sets}세트 × {plan.reps}.</p>
        ) : (
          <ol className="divide-y divide-line">
            {sets.map((s, i) => (
              <li key={i} className="flex items-center gap-3 py-1.5">
                <span className="w-12 text-[0.8125rem] text-mute">{i + 1}세트</span>
                <span className="flex-1 text-[1rem] font-semibold tabular-nums">
                  {kind === "weight" ? `${fmtKg(s.w)}kg × ${s.r}` : `${s.r}${unit}`}
                </span>
                <button onClick={() => remove(i)} className="min-h-10 px-2 text-[0.8125rem] text-mute" aria-label={`${i + 1}세트 지우기`}>
                  지우기
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>

      {history.length > 0 && (
        <div className="mt-5">
          <h3 className="mb-1.5 text-[0.9375rem] font-bold">지난 기록</h3>
          <ul className="space-y-2">
            {history.map((h) => {
              const v = scoreOf(h);
              return (
                <li key={h.date} className="text-[0.875rem]">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="w-12 shrink-0 text-[0.8125rem] text-mute tabular-nums">{h.date.slice(5).replace("-", "/")}</span>
                    <span className="min-w-0 flex-1 truncate tabular-nums">{formatSets(h.sets, kind)}</span>
                    <span className="shrink-0 text-[0.8125rem] text-mute tabular-nums">
                      {kind === "weight" ? `1RM ${fmtKg(Math.round(h.best))}kg` : `최고 ${v}${unit}`}
                    </span>
                  </div>
                  <div className="mt-1 h-1 rounded-full bg-panel">
                    <div className="h-1 rounded-full" style={{ width: `${barPct(v)}%`, background: "var(--chart)" }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {onSwap && alternativesFor(orig ?? name).length > 0 && (
        <div className="mt-5 border-t border-line pt-4">
          <h3 className="text-[0.9375rem] font-bold">다른 운동으로 바꾸기</h3>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {orig && (
              <li>
                <button onClick={() => onSwap(null)} className="min-h-10 rounded-full border border-line px-3.5 text-[0.875rem]">
                  원래대로 · {orig}
                </button>
              </li>
            )}
            {alternativesFor(orig ?? name)
              .filter((a) => a !== name)
              .map((a) => (
                <li key={a}>
                  <button onClick={() => onSwap(a)} className="min-h-10 rounded-full bg-panel px-3.5 text-[0.875rem] transition hover:bg-line/60">
                    {a}
                  </button>
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
}
