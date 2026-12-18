"use client";
import { useMemo, useState } from "react";
import { GOAL_LABEL, bmiLabel, bodyTrend, recompSummary, type BodyEntry } from "@mycodi/engine";
import { CareNav } from "@/components/CareNav";
import { useToast } from "@/components/Toast";
import { TrendChart } from "@/components/TrendChart";
import { ProgressPhotos } from "@/components/ProgressPhotos";
import { FuelCard } from "@/components/FuelCard";
import { GoalsCard } from "@/components/GoalsCard";
import { Button, Card, Empty, Field, Page, Seg, inputCls } from "@/components/ui";
import { useBodyLog, useProfile, useWorkoutProfile } from "@/lib/data";
import { addDays, todayStr } from "@/lib/store";

type Metric = "weight" | "waist" | "muscle" | "fat";
const UNIT: Record<Metric, string> = { weight: "kg", waist: "cm", muscle: "kg", fat: "%" };
const NAME: Record<Metric, string> = { weight: "몸무게", waist: "허리둘레", muscle: "골격근량", fat: "체지방률" };
const RANGES = [
  { v: 30, label: "30일" },
  { v: 90, label: "90일" },
  { v: 0, label: "전체" },
] as const;

const TONE = {
  good: { cls: "bg-acbg text-ac", icon: "✓" },
  slow: { cls: "bg-panel text-ink", icon: "…" },
  off: { cls: "bg-warn/10 text-warn", icon: "!" },
  info: { cls: "bg-panel text-mute", icon: "i" },
};

const sign = (n: number) => (n > 0 ? `+${n}` : `${n}`);

export default function BodyPage() {
  const today = todayStr();
  const [log, setLog, ready] = useBodyLog();
  const [profile, setProfile] = useProfile();
  const [wp] = useWorkoutProfile();
  const toast = useToast();
  const [metric, setMetric] = useState<Metric>("weight");
  const [range, setRange] = useState<30 | 90 | 0>(30);
  const [date, setDate] = useState(today);
  const [draft, setDraft] = useState<{ weight: string; waist: string; muscle: string; fat: string } | null>(null);
  const [comp, setComp] = useState(false);

  // 입력칸: 고른 날짜의 기록을 보여 주고, 사용자가 고치면 draft로
  const cur = log[date] ?? {};
  const form = draft ?? { weight: cur.weight?.toString() ?? "", waist: cur.waist?.toString() ?? "", muscle: cur.muscle?.toString() ?? "", fat: cur.fat?.toString() ?? "" };
  const showComp = comp || cur.muscle !== undefined || cur.fat !== undefined;
  const hasComp = useMemo(() => Object.values(log).some((e) => e.muscle !== undefined || e.fat !== undefined), [log]);
  const recomp = useMemo(() => recompSummary(log, today), [log, today]);

  const trend = useMemo(() => bodyTrend(log, metric, today, { goal: wp.goal, height: profile.height }), [log, metric, today, wp.goal, profile.height]);
  const shown = useMemo(() => (range ? trend.points.filter((p) => p.date > addDays(today, -range)) : trend.points), [trend, range, today]);
  const entries = useMemo(() => Object.entries(log).sort((a, b) => b[0].localeCompare(a[0])), [log]);

  function save() {
    // 칸마다 따로 본다: 비우면 그 값은 지우고, 잘못 넣었으면 저장하지 않고 알려 준다
    // (예전엔 잘못된 칸을 조용히 버리고 저장해서 있던 허리둘레가 사라졌다)
    const fields = [
      ["weight", "몸무게", 20, 300],
      ["waist", "허리둘레", 40, 200],
      ["muscle", "골격근량", 10, 80],
      ["fat", "체지방률", 2, 60],
    ] as const;
    const e: BodyEntry = {};
    for (const [k, label, lo, hi] of fields) {
      const raw = form[k].trim().replace(",", ".");
      if (!raw) continue;
      const n = Number(raw);
      if (!Number.isFinite(n) || n <= lo || n >= hi) return toast(`${label} 값을 확인해 주세요 (${lo}~${hi})`);
      e[k] = Math.round(n * 10) / 10;
    }
    if (!e.weight && !e.waist && !e.muscle && !e.fat) return toast("몸무게나 허리둘레를 넣어 주세요");
    const prev = log[date];
    setLog((l) => ({ ...l, [date]: e }));
    // 가장 최근 기록이면 내 정보의 몸무게도 맞춘다 (사이즈 추천에 쓰임)
    const latest = Object.keys(log).filter((d) => log[d]?.weight).sort().at(-1);
    if (e.weight && (!latest || date >= latest)) setProfile({ ...profile, weight: Math.round(e.weight) });
    setDraft(null);
    toast(`${date === today ? "오늘" : date.slice(5).replace("-", "/")} 기록을 저장했어요`, {
      label: "되돌리기",
      run: () =>
        setLog((l) => {
          const n = { ...l };
          if (prev) n[date] = prev;
          else delete n[date];
          return n;
        }),
    });
  }

  function remove(d: string) {
    const prev = log[d]!;
    setLog((l) => {
      const n = { ...l };
      delete n[d];
      return n;
    });
    toast("기록을 지웠어요", { label: "되돌리기", run: () => setLog((l) => ({ ...l, [d]: prev })) });
  }

  const latest = trend.latest;
  // 체성분은 띄엄띄엄 재니 평균 대신 마지막 측정값
  const comps = metric === "muscle" || metric === "fat";
  const tone = trend.verdict ? TONE[trend.verdict.tone] : undefined;

  return (
    <Page title="몸 기록" sub={<CareNav />}>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-5">
        <Card>
          <h2 className="mb-3 text-[1.0625rem] font-bold">기록하기</h2>
          <div className="grid grid-cols-2 gap-2">
            <Field label="몸무게 (kg)">
              <input className={inputCls} inputMode="decimal" placeholder="72.4" value={form.weight} onChange={(e) => setDraft({ ...form, weight: e.target.value })} />
            </Field>
            <Field label="허리둘레 (cm)">
              <input className={inputCls} inputMode="decimal" placeholder="82" value={form.waist} onChange={(e) => setDraft({ ...form, waist: e.target.value })} />
            </Field>
          </div>
          {showComp ? (
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Field label="골격근량 (kg)">
                <input className={inputCls} inputMode="decimal" placeholder="33.5" value={form.muscle} onChange={(e) => setDraft({ ...form, muscle: e.target.value })} />
              </Field>
              <Field label="체지방률 (%)">
                <input className={inputCls} inputMode="decimal" placeholder="18.2" value={form.fat} onChange={(e) => setDraft({ ...form, fat: e.target.value })} />
              </Field>
            </div>
          ) : (
            <button type="button" className="mt-2 min-h-10 text-[0.8125rem] font-semibold text-ac" onClick={() => setComp(true)}>
              + 골격근량·체지방률도 넣기
            </button>
          )}
          <div className="mt-2 flex items-end gap-2">
            <Field label="날짜">
              <input
                type="date"
                className={inputCls}
                value={date}
                max={today}
                onChange={(e) => {
                  setDate(e.target.value || today);
                  setDraft(null);
                }}
              />
            </Field>
            <Button className="flex-1" onClick={save} disabled={!ready}>
              {log[date] ? "고치기" : "저장"}
            </Button>
          </div>
        </Card>

        <Card>
          <Seg
            value={metric}
            onChange={setMetric}
            options={[
              { v: "weight", label: "몸무게" },
              { v: "waist", label: "허리" },
              { v: "muscle", label: "골격근" },
              { v: "fat", label: "체지방" },
            ]}
          />
          {latest ? (
            <div className="mt-4 grid grid-cols-3 gap-2">
              <div>
                <p className="text-[0.75rem] text-mute">{comps ? "최근 측정" : "최근 7일 평균"}</p>
                <p className="text-[1.625rem] font-bold tabular-nums leading-tight">
                  {comps ? latest.value : latest.smooth}
                  <span className="text-[0.875rem] font-semibold text-mute">{UNIT[metric]}</span>
                </p>
              </div>
              <div>
                <p className="text-[0.75rem] text-mute">지난주보다</p>
                <p className="text-[1.625rem] font-bold tabular-nums leading-tight">{trend.weekChange !== undefined ? sign(trend.weekChange) : "—"}</p>
              </div>
              <div>
                <p className="text-[0.75rem] text-mute">{metric === "weight" ? "BMI" : "처음보다"}</p>
                <p className="text-[1.625rem] font-bold tabular-nums leading-tight">
                  {metric === "weight" ? (trend.bmi ?? "—") : trend.totalChange !== undefined ? sign(trend.totalChange) : "—"}
                </p>
                {metric === "weight" && trend.bmi && <p className="text-[0.6875rem] text-mute">{bmiLabel(trend.bmi)}</p>}
              </div>
            </div>
          ) : null}
          {trend.verdict && tone && (
            <p className={`mt-3 flex items-start gap-2 rounded-2xl px-3 py-2.5 text-[0.875rem] ${tone.cls}`}>
              <span className="grid size-5 shrink-0 place-items-center rounded-full border border-current text-[0.6875rem] font-bold" aria-hidden>
                {tone.icon}
              </span>
              <span>
                {metric === "weight" && <b>{GOAL_LABEL[wp.goal]} · </b>}
                {trend.verdict.text}
              </span>
            </p>
          )}
          {(metric === "muscle" || metric === "fat") && recomp && <p className="mt-2 text-[0.8125rem]">{recomp}</p>}
        </Card>

        <Card className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-[1.0625rem] font-bold">{NAME[metric]} 추이</h2>
            <div className="flex gap-1 text-[0.8125rem]" role="group" aria-label="기간">
              {RANGES.map((r) => (
                <button key={r.v} onClick={() => setRange(r.v)} aria-pressed={range === r.v} className={`min-h-8 rounded-full px-2.5 ${range === r.v ? "bg-ink font-semibold text-bg" : "text-mute hover:bg-panel"}`}>
                  {r.label}
                </button>
              ))}
            </div>
          </div>
          {shown.length ? (
            <TrendChart points={shown} unit={UNIT[metric]} label={NAME[metric]} />
          ) : (
            <Empty title="아직 기록이 없어요" body={`${range ? `최근 ${range}일 동안 ` : ""}${NAME[metric]} 기록이 없어요. 위에서 오늘 것부터 넣어 보세요.`} />
          )}
        </Card>

        <ProgressPhotos body={log} />
        <GoalsCard className="lg:col-span-2" />
        <FuelCard wide className="lg:col-span-2" />

        {entries.length > 0 && (
          <Card className="lg:col-span-2">
            <h2 className="mb-1 text-[1.0625rem] font-bold">기록</h2>
            <table className="w-full text-[0.875rem]">
              <thead>
                <tr className="text-left text-[0.75rem] text-mute">
                  <th className="py-2 font-normal">날짜</th>
                  <th className="py-2 text-right font-normal">몸무게</th>
                  <th className="py-2 text-right font-normal">허리</th>
                  {hasComp && <th className="py-2 text-right font-normal">근육·지방</th>}
                  <th className="w-14"><span className="sr-only">지우기</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {entries.slice(0, 14).map(([d, e]) => (
                  <tr key={d}>
                    <td className="py-2">
                      <button
                        className="min-h-9 text-left"
                        onClick={() => {
                          setDate(d);
                          setDraft(null);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        {d === today ? "오늘" : d.slice(5).replace("-", "/")}
                      </button>
                    </td>
                    <td className="py-2 text-right tabular-nums">{e.weight ? `${e.weight}kg` : "—"}</td>
                    <td className="py-2 text-right tabular-nums">{e.waist ? `${e.waist}cm` : "—"}</td>
                    {hasComp && <td className="py-2 text-right tabular-nums">{e.muscle !== undefined || e.fat !== undefined ? `${e.muscle ?? "—"}kg · ${e.fat ?? "—"}%` : "—"}</td>}
                    <td className="py-2 text-right">
                      <button className="min-h-9 px-1 text-[0.8125rem] text-mute" onClick={() => remove(d)}>
                        지우기
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {entries.length > 14 && <p className="mt-2 text-[0.75rem] text-mute">최근 14개만 보여요. 전체 {entries.length}개</p>}
          </Card>
        )}
      </div>
    </Page>
  );
}
