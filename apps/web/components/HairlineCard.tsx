"use client";
import { useState } from "react";
import { HAIRLINE_STAGE, SCALP_TIPS, hairlineReport, type HairlineCheck, type HairlineStage } from "@mycodi/engine";
import { useToast } from "@/components/Toast";
import { Card } from "@/components/ui";
import { todayStr, useStored } from "@/lib/store";

const SCALP = "#e6c4a2";
const BALD: Record<HairlineStage, string[]> = {
  1: [],
  2: ["M11 9 Q14 13 15.5 7.5 Z", "M29 9 Q26 13 24.5 7.5 Z"],
  3: ["M10 11 Q15 19 16.5 7 Z", "M30 11 Q25 19 23.5 7 Z"],
  4: ["M10 11 Q15 22 17 7 Z", "M30 11 Q25 22 23 7 Z", "M20 28 m-3.5 0 a3.5 3.5 0 1 0 7 0 a3.5 3.5 0 1 0 -7 0"],
  5: ["M9.5 12 Q16 25 20 14 Q24 25 30.5 12 L28 8 Q20 4 12 8 Z", "M20 29 m-5.5 0 a5.5 5.5 0 1 0 11 0 a5.5 5.5 0 1 0 -11 0"],
  6: ["M9 13 Q11 31 20 37 Q29 31 31 13 L28 8 Q20 4 12 8 Z"],
  7: ["M20 23 m-12 0 a12 16 0 1 0 24 0 a12 16 0 1 0 -24 0"],
};

/** 위에서 본 머리 (앞이 위쪽) */
export function HairlineArt({ stage, className = "" }: { stage: HairlineStage; className?: string }) {
  return (
    <svg viewBox="0 0 40 46" className={className} aria-hidden>
      <ellipse cx={20} cy={24} rx={15} ry={19} fill="#3b3430" className="stroke-mute" strokeWidth={0.8} />
      {BALD[stage].map((d, i) => (
        <path key={i} d={d} fill={SCALP} />
      ))}
      <path d="M17 4 Q20 1.5 23 4" fill="none" className="stroke-mute" strokeWidth={1.2} strokeLinecap="round" />
    </svg>
  );
}

const STAGES = [1, 2, 3, 4, 5, 6, 7] as HairlineStage[];
const LEVEL = { ok: "text-ac", watch: "text-ink", see: "text-warn" } as const;

/** 헤어라인 자가 체크: 그림과 비교해 한 달에 한 번 기록 */
export function HairlineCard({ className = "" }: { className?: string }) {
  const [checks, setChecks] = useStored<HairlineCheck[]>("hairlineChecks", []);
  const toast = useToast();
  const today = todayStr();
  const last = [...checks].sort((a, b) => a.date.localeCompare(b.date)).pop();
  // 고른 것만 따로 두고 나머지는 마지막 기록을 따른다 (기록을 늦게 읽어 와도 맞는 값으로 보이게)
  const [draft, setDraft] = useState<{ stage?: HairlineStage; crown?: 0 | 1 | 2; shed?: 0 | 1 | 2 }>({});
  const stage = draft.stage ?? last?.stage ?? 2;
  const crown = draft.crown ?? last?.crown ?? 0;
  const shed = draft.shed ?? last?.shed ?? 0;
  const setStage = (v: HairlineStage) => setDraft((d) => ({ ...d, stage: v }));
  const setCrown = (v: 0 | 1 | 2) => setDraft((d) => ({ ...d, crown: v }));
  const setShed = (v: 0 | 1 | 2) => setDraft((d) => ({ ...d, shed: v }));
  const r = hairlineReport(checks, today);

  function save() {
    const before = checks.find((c) => c.date === today);
    const entry = { date: today, stage, crown, shed };
    setChecks((cs) => [...cs.filter((c) => c.date !== today), entry]);
    // 되돌리기는 오늘 기록만 예전대로 (그사이 다른 변화는 건드리지 않게)
    toast("오늘 헤어라인을 기록했어요", { label: "되돌리기", run: () => setChecks((cs) => [...cs.filter((c) => c.date !== today), ...(before ? [before] : [])]) });
  }

  const seg = (v: number, set: (n: 0 | 1 | 2) => void, labels: string[], name: string) => (
    <div className="flex gap-1" role="group" aria-label={name}>
      {labels.map((l, i) => (
        <button key={l} onClick={() => set(i as 0 | 1 | 2)} aria-pressed={v === i} className={`min-h-9 flex-1 rounded-full px-2 text-[0.8125rem] ${v === i ? "bg-ink font-semibold text-bg" : "bg-panel"}`}>
          {l}
        </button>
      ))}
    </div>
  );

  return (
    <Card className={className}>
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-[1.0625rem] font-bold">헤어라인 체크</h2>
        {r.nextCheck && <span className="text-[0.75rem] text-mute tabular-nums">다음 체크 {r.nextCheck.slice(5).replace("-", "/")}</span>}
      </div>
      <p className={`mt-1 text-[0.875rem] ${r.latest ? LEVEL[r.level] : ""}`}>
        {r.latest && (
          <b className="font-semibold">
            {HAIRLINE_STAGE[r.latest.stage].label}
            {r.months > 0 && ` · ${r.months}개월 동안 ${r.change > 0 ? `${r.change}단계 진행` : "변화 없음"}`}.{" "}
          </b>
        )}
        {r.text}
      </p>

      <div className="no-scrollbar -mx-1 mt-2 flex gap-1.5 overflow-x-auto px-1 pb-1" role="group" aria-label="헤어라인 단계">
        {STAGES.map((s) => (
          <button key={s} onClick={() => setStage(s)} aria-pressed={stage === s} className={`flex w-16 shrink-0 flex-col items-center rounded-2xl border p-1.5 ${stage === s ? "border-ac bg-acbg" : "border-line hover:bg-panel"}`}>
            <HairlineArt stage={s} className="h-12 w-10" />
            <span className={`text-[0.75rem] ${stage === s ? "font-semibold text-ac" : ""}`}>{s}단계</span>
          </button>
        ))}
      </div>
      <p className="mt-1.5 text-[0.8125rem]">{HAIRLINE_STAGE[stage].desc}</p>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <div>
          <p className="mb-1 text-[0.75rem] text-mute">정수리</p>
          {seg(crown, setCrown, ["괜찮아요", "조금 비어요", "많이 비어요"], "정수리")}
        </div>
        <div>
          <p className="mb-1 text-[0.75rem] text-mute">빠지는 양</p>
          {seg(shed, setShed, ["평소", "늘었어요", "많이 늘었어요"], "빠지는 양")}
        </div>
      </div>
      <button onClick={save} className="mt-3 min-h-10 rounded-full bg-ac px-4 text-[0.875rem] font-semibold text-onac">
        {checks.some((c) => c.date === today) ? "오늘 기록 고치기" : "오늘 기록하기"}
      </button>

      {checks.length > 1 && (
        <ol className="mt-3 flex gap-2 overflow-x-auto text-center text-[0.6875rem] text-mute tabular-nums" aria-label="지난 기록">
          {[...checks]
            .sort((a, b) => a.date.localeCompare(b.date))
            .slice(-6)
            .map((c) => (
              <li key={c.date} className="shrink-0">
                <HairlineArt stage={c.stage} className="mx-auto h-9 w-8" />
                {c.date.slice(2, 7).replace("-", ".")}
              </li>
            ))}
        </ol>
      )}

      <details className="mt-3 rounded-2xl bg-panel p-3 text-[0.8125rem]">
        <summary className="cursor-pointer font-semibold">두피 지키는 습관 5가지</summary>
        <ul className="mt-2 space-y-1.5">
          {SCALP_TIPS.map(([t, b]) => (
            <li key={t}>
              <b className="font-semibold">{t}</b> <span className="text-mute">{b}</span>
            </li>
          ))}
        </ul>
      </details>
    </Card>
  );
}
