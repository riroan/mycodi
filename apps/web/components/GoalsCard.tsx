"use client";
import { useMemo, useState } from "react";
import { fmtKg, goalCurrent, goalStatus, liftOverview, type GoalKind, type UserGoal } from "@mycodi/engine";
import { Button, Card, Seg, Sheet } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { useBodyLog, useGoals, useLiftLog } from "@/lib/data";
import { todayStr, uid } from "@/lib/store";

const KIND_LABEL: Record<GoalKind, string> = { weight: "몸무게", waist: "허리", lift: "운동 무게" };

function Stepper({ value, step, unit, min, max, onChange }: { value: number; step: number; unit: string; min: number; max: number; onChange: (v: number) => void }) {
  const r = (v: number) => Math.min(max, Math.max(min, Math.round(v * 10) / 10));
  // 숫자를 직접 칠 수도 있게 (72→65kg를 ±로 14번 누르지 않게)
  const [text, setText] = useState<string | null>(null);
  return (
    <div className="flex items-center gap-2">
      <button onClick={() => onChange(r(value - step))} disabled={value - step < min} className="grid size-12 disabled:opacity-40 place-items-center rounded-2xl bg-panel text-[1.375rem]" aria-label="줄이기">
        −
      </button>
      <label className="flex flex-1 items-baseline justify-center gap-1">
        <input
          inputMode="decimal"
          aria-label={`목표 (${unit})`}
          className="w-28 bg-transparent text-center text-[1.75rem] font-semibold tabular-nums outline-none focus:underline"
          value={text ?? fmtKg(value)}
          onChange={(e) => {
            const t = e.target.value.replace(",", ".").replace(/[^\d.]/g, "");
            setText(t);
            const n = Number(t);
            if (t && Number.isFinite(n) && n >= min && n <= max) onChange(Math.round(n * 10) / 10);
          }}
          onBlur={() => setText(null)}
        />
        <span className="text-[0.9375rem] text-mute">{unit}</span>
      </label>
      <button onClick={() => onChange(r(value + step))} disabled={value + step > max} className="grid size-12 disabled:opacity-40 place-items-center rounded-2xl bg-panel text-[1.375rem]" aria-label="늘리기">
        +
      </button>
    </div>
  );
}

/** 목표(몸무게·허리·운동 무게)와 지금 속도로 언제쯤 닿는지 */
export function GoalsCard({ className = "" }: { className?: string }) {
  const [goals, setGoals] = useGoals();
  const [body] = useBodyLog();
  const [lifts] = useLiftLog();
  const toast = useToast();
  const today = todayStr();
  const [adding, setAdding] = useState(false);
  const [kind, setKind] = useState<GoalKind>("weight");
  const liftNames = useMemo(() => liftOverview(lifts).filter((l) => l.kind === "weight").map((l) => l.name), [lifts]);
  const [lift, setLift] = useState<string>("");
  const [target, setTarget] = useState(0);

  const cur = goalCurrent({ kind, lift: lift || liftNames[0] }, body, lifts, today);
  const open = () => {
    setKind("weight");
    setLift(liftNames[0] ?? "");
    const c = goalCurrent({ kind: "weight" }, body, lifts, today);
    setTarget(c ? Math.round(c - 3) : 70);
    setAdding(true);
  };
  const pickKind = (k: GoalKind) => {
    setKind(k);
    const c = goalCurrent({ kind: k, lift: lift || liftNames[0] }, body, lifts, today);
    setTarget(k === "lift" ? (c ? Math.ceil((c + 10) / 5) * 5 : 60) : c ? Math.round(c - 3) : k === "waist" ? 80 : 70);
  };
  const save = () => {
    const l = kind === "lift" ? lift || liftNames[0] : undefined;
    const start = goalCurrent({ kind, lift: l }, body, lifts, today) ?? target;
    setGoals((g) => [...g.filter((x) => !(x.kind === kind && x.lift === l)), { id: uid(), kind, lift: l, target, start, createdOn: today }]);
    setAdding(false);
  };
  const remove = (g: UserGoal) => {
    setGoals((list) => list.filter((x) => x.id !== g.id));
    toast("목표를 지웠어요", { label: "되돌리기", run: () => setGoals((list) => [...list, g]) });
  };

  return (
    <Card className={className}>
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <h2 className="text-[1.0625rem] font-bold">목표</h2>
        <button onClick={open} className="min-h-9 text-[0.875rem] font-semibold text-ac">
          + 목표
        </button>
      </div>
      {goals.length === 0 ? (
        <button onClick={open} className="block w-full rounded-2xl bg-panel px-3.5 py-3 text-left">
          <p className="text-[0.9375rem] font-semibold">목표 하나 세워 보기</p>
        </button>
      ) : (
        <ul className="divide-y divide-line">
          {goals.map((g) => {
            const s = goalStatus(g, body, lifts, today);
            return (
              <li key={g.id} className="py-3 first:pt-1 last:pb-0">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[0.9375rem] font-semibold">
                    {g.kind === "lift" ? g.lift : KIND_LABEL[g.kind]} {fmtKg(g.target)}
                    {s.unit}
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-[0.8125rem] tabular-nums text-mute">
                      {s.current !== undefined ? `지금 ${fmtKg(Math.round(s.current * 10) / 10)}${s.unit}` : ""}
                    </span>
                    <button onClick={() => remove(g)} className="text-[0.8125rem] text-mute" aria-label={`${g.lift ?? KIND_LABEL[g.kind]} 목표 지우기`}>
                      ×
                    </button>
                  </div>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-panel" role="progressbar" aria-label={`${g.kind === "lift" ? g.lift : KIND_LABEL[g.kind]} 목표 진행률`} aria-valuenow={s.pct} aria-valuemin={0} aria-valuemax={100}>
                  <div className={`h-full rounded-full ${s.done ? "bg-ac" : "bg-ink/70"}`} style={{ width: `${Math.max(3, s.pct)}%` }} />
                </div>
                <p className={`mt-1.5 text-[0.75rem] ${s.done ? "font-semibold text-ac" : "text-mute"}`}>{s.text}</p>
              </li>
            );
          })}
        </ul>
      )}

      <Sheet open={adding} onClose={() => setAdding(false)} title="목표 세우기">
        <div className="space-y-4">
          <Seg value={kind} options={(Object.keys(KIND_LABEL) as GoalKind[]).map((k) => ({ v: k, label: KIND_LABEL[k] }))} onChange={pickKind} />
          {kind === "lift" &&
            (liftNames.length ? (
              <div className="flex flex-wrap gap-1.5">
                {liftNames.map((n) => (
                  <button
                    key={n}
                    onClick={() => {
                      setLift(n);
                      const c = goalCurrent({ kind: "lift", lift: n }, body, lifts, today);
                      setTarget(c ? Math.ceil((c + 10) / 5) * 5 : 60);
                    }}
                    aria-pressed={(lift || liftNames[0]) === n}
                    className={`min-h-9 rounded-full px-3 text-[0.8125rem] ${(lift || liftNames[0]) === n ? "bg-ink text-bg" : "bg-panel"}`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            ) : (
              <p className="rounded-2xl bg-panel p-3 text-[0.8125rem] text-mute">운동을 한 번 기록하면 고를 수 있어요.</p>
            ))}
          {!(kind === "lift" && !liftNames.length) && (
            <>
              <Stepper
                value={target}
                step={kind === "lift" ? 2.5 : kind === "waist" ? 1 : 0.5}
                min={kind === "lift" ? 2.5 : kind === "waist" ? 50 : 35}
                max={kind === "lift" ? 400 : kind === "waist" ? 150 : 200}
                unit={kind === "waist" ? "cm" : "kg"}
                onChange={setTarget}
              />
              <p className="text-center text-[0.8125rem] text-mute">
                {cur !== undefined ? `지금 ${fmtKg(Math.round(cur * 10) / 10)}${kind === "waist" ? "cm" : "kg"}` : "아직 기록이 없어요. 기록이 생기면 거기서부터 재요"}
              </p>
              <Button className="w-full" onClick={save}>
                목표로 정하기
              </Button>
            </>
          )}
        </div>
      </Sheet>
    </Card>
  );
}
