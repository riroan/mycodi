"use client";
import { useMemo, useState } from "react";
import {
  CUP_ML,
  PROTEIN_FOODS,
  fuelStats,
  fuelTargets,
  latestWeight,
  proteinOf,
} from "@mycodi/engine";
import { Card } from "@/components/ui";
import { useToast } from "@/components/Toast";
import {
  useBodyLog,
  useFuelLog,
  useProfile,
  useWorkoutProfile,
} from "@/lib/data";
import { todayStr } from "@/lib/store";

function Bar({ value, max }: { value: number; max: number }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="h-2 overflow-hidden rounded-full bg-panel">
      <div
        className={`h-full rounded-full transition-[width] ${value >= max ? "bg-ac" : "bg-ink/70"}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function Cup({ full }: { full: boolean }) {
  return (
    <svg viewBox="0 0 20 24" className="h-6 w-5" aria-hidden>
      <path
        d="M3 3h14l-1.6 17.2A2 2 0 0 1 13.4 22H6.6a2 2 0 0 1-2-1.8z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        className={full ? "text-ac" : "text-mute/50"}
      />
      {full && (
        <path
          d="M4.4 9h11.2l-1.1 11.1a1 1 0 0 1-1 .9H6.5a1 1 0 0 1-1-.9z"
          className="fill-ac"
        />
      )}
    </svg>
  );
}

/** 오늘 단백질·물 기록 카드. 목표는 최근 체중과 운동 목표로 정한다 */
export function FuelCard({
  className = "",
  wide = false,
}: {
  className?: string;
  wide?: boolean;
}) {
  const today = todayStr();
  const [log, setLog] = useFuelLog();
  const [body] = useBodyLog();
  const [me] = useProfile();
  const [wp] = useWorkoutProfile();
  const toast = useToast();
  const [custom, setCustom] = useState<string | null>(null);

  const weight = latestWeight(body, me.weight);
  const tg = useMemo(() => fuelTargets(weight, wp.goal), [weight, wp.goal]);
  const stats = useMemo(() => fuelStats(log, today, tg), [log, today, tg]);
  const day = log[today] ?? {};
  const protein = proteinOf(day);
  const water = day.water ?? 0;

  const addProtein = (name: string, g: number) => {
    const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
    setLog((l) => {
      const d = l[today] ?? {};
      return {
        ...l,
        [today]: { ...d, protein: [...(d.protein ?? []), { id, name, g }] },
      };
    });
    toast(`${name} +${g}g`, {
      label: "되돌리기",
      run: () =>
        setLog((l) => ({
          ...l,
          [today]: {
            ...l[today],
            protein: (l[today]?.protein ?? []).filter((p) => p.id !== id),
          },
        })),
    });
  };
  const removeProtein = (id: string) =>
    setLog((l) => ({
      ...l,
      [today]: {
        ...l[today],
        protein: (l[today]?.protein ?? []).filter((p) => p.id !== id),
      },
    }));
  const setWater = (n: number) =>
    setLog((l) => ({ ...l, [today]: { ...l[today], water: Math.max(0, n) } }));
  const cups = Math.max(tg.water, water);

  return (
    <Card className={className}>
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="text-[17px] font-bold">단백질·물</h2>
        <span className="text-[12px] text-mute tabular-nums">
          {tg.weightAssumed ? "체중 70kg 기준" : `${weight}kg`} · 1kg당{" "}
          {tg.perKg}g
        </span>
      </div>

      <div className={wide ? "lg:grid lg:grid-cols-2 lg:gap-8" : ""}>
        <div className="min-w-0">
          <div className="mb-1.5 flex items-baseline justify-between">
            <span className="text-[14px] font-semibold">단백질</span>
            <span className="text-[14px] tabular-nums">
              <b className={protein >= tg.protein ? "text-ac" : ""}>
                {protein}
              </b>
              <span className="text-mute"> / {tg.protein}g</span>
            </span>
          </div>
          <Bar value={protein} max={tg.protein} />
          {(day.protein?.length ?? 0) > 0 && (
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {day.protein!.map((p) => (
                <li key={p.id}>
                  <button
                    onClick={() => removeProtein(p.id)}
                    className="flex min-h-8 items-center gap-1 rounded-full bg-acbg px-2.5 text-[12px] text-ac"
                    aria-label={`${p.name} ${p.g}g 지우기`}
                  >
                    {p.name} {p.g}g{" "}
                    <span aria-hidden className="opacity-60">
                      ×
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="-mx-1 mt-2.5 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] lg:flex-wrap lg:overflow-visible">
            {PROTEIN_FOODS.map((f) => (
              <button
                key={f.name}
                onClick={() => addProtein(f.name, f.g)}
                className="flex min-h-11 shrink-0 flex-col items-start justify-center rounded-xl border border-line px-3 text-left transition hover:bg-panel active:scale-[0.97]"
              >
                <span className="text-[13px] font-semibold leading-tight">
                  + {f.name}
                </span>
                <span className="text-[11px] leading-tight text-mute tabular-nums">
                  {f.unit} · {f.g}g
                </span>
              </button>
            ))}
            {custom === null ? (
              <button
                onClick={() => setCustom("")}
                className="flex min-h-11 shrink-0 items-center rounded-xl border border-dashed border-line px-3 text-[13px] text-mute"
              >
                직접 입력
              </button>
            ) : (
              <form
                className="flex shrink-0 items-center gap-1 rounded-xl border border-line px-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  const g = Math.round(Number(custom));
                  if (g > 0 && g < 200) addProtein("직접", g);
                  setCustom(null);
                }}
              >
                <input
                  autoFocus
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={custom}
                  onChange={(e) =>
                    setCustom(e.target.value.replace(/\D/g, "").slice(0, 3))
                  }
                  onBlur={() => !custom && setCustom(null)}
                  className="w-12 bg-transparent py-2 text-right text-[16px] tabular-nums outline-none"
                  aria-label="단백질 g"
                />
                <span className="text-[13px] text-mute">g</span>
                <button className="ml-1 min-h-9 rounded-lg bg-ink px-2.5 text-[13px] font-semibold text-bg">
                  추가
                </button>
              </form>
            )}
          </div>
        </div>

        <div className={`mt-4 min-w-0 ${wide ? "lg:mt-0" : ""}`}>
          <div className="mb-1.5 flex items-baseline justify-between">
            <span className="text-[14px] font-semibold">물</span>
            <span className="text-[14px] tabular-nums">
              <b className={water >= tg.water ? "text-ac" : ""}>{water}</b>
              <span className="text-mute">
                {" "}
                / {tg.water}잔 · {((water * CUP_ML) / 1000).toFixed(1)}L
              </span>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-1 gap-y-1">
            {Array.from({ length: cups }, (_, i) => (
              <button
                key={i}
                onClick={() => setWater(i + 1 === water ? i : i + 1)}
                className="grid size-9 place-items-center rounded-lg transition hover:bg-panel"
                aria-label={`${i + 1}잔`}
                aria-pressed={i < water}
              >
                <Cup full={i < water} />
              </button>
            ))}
            <button
              onClick={() => setWater(water + 1)}
              className="grid size-9 place-items-center rounded-lg text-[18px] text-mute hover:bg-panel"
              aria-label="한 잔 더"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {stats.logged >= 2 && (
        <p className="mt-3 text-[12px] text-mute tabular-nums">
          최근 7일 중 {stats.logged}일 기록 · 단백질 목표 {stats.proteinHit}일 ·
          물 목표 {stats.waterHit}일
        </p>
      )}
    </Card>
  );
}
