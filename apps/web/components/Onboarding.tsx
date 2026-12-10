"use client";
import { useState } from "react";
import { GOAL_LABEL, TPO_LABEL, type Goal, type Tpo } from "@mycodi/engine";
import { AppGlyph } from "./AppGlyph";
import { Garment } from "./Garment";
import { Button, Chip, Seg, inputCls } from "./ui";
import { useCloset, useOnboarded, useOutfits, useProfile, useWorkoutProfile } from "@/lib/data";

const COLD = [
  { v: -2, label: "더위를 많이 타요", hint: "남들보다 한 겹 덜" },
  { v: 0, label: "보통이에요", hint: "기온 그대로" },
  { v: 2, label: "추위를 많이 타요", hint: "남들보다 한 겹 더" },
] as const;

const DRESS = [
  { v: "none", label: "자유 복장", hint: "후드·데님도 OK" },
  { v: "bizcasual", label: "비즈니스 캐주얼", hint: "셔츠·슬랙스·니트" },
  { v: "suit", label: "정장", hint: "수트·구두" },
] as const;

function Option({ on, title, hint, onClick }: { on: boolean; title: string; hint: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`flex min-h-16 w-full items-center justify-between rounded-2xl border px-4 text-left transition ${on ? "border-ink bg-ink text-bg" : "border-line bg-card hover:bg-panel"}`}
    >
      <span>
        <span className="block text-[16px] font-semibold">{title}</span>
        <span className={`text-[13px] ${on ? "opacity-70" : "text-mute"}`}>{hint}</span>
      </span>
      <span className={`grid size-6 place-items-center rounded-full border ${on ? "border-bg bg-bg text-ink" : "border-line"}`} aria-hidden>
        {on && "✓"}
      </span>
    </button>
  );
}

/** 처음 열었을 때 한 번: 체감 온도, 복장 기준, 옷장 시작 방식. */
export function Onboarding() {
  const [done, setDone, ready] = useOnboarded();
  const [p, setP] = useProfile();
  const [wp, setWp] = useWorkoutProfile();
  const [, setCloset] = useCloset();
  const [, setOutfits] = useOutfits();
  const [step, setStep] = useState(0);

  if (!ready || done) return null;

  const finish = (keepSamples: boolean) => {
    if (!keepSamples) {
      setCloset((c) => c.filter((i) => !i.id.startsWith("s-")));
      setOutfits((o) => o.filter((x) => !x.itemIds.some((id) => id.startsWith("s-"))));
    }
    setDone(true);
  };

  const toggleTpo = (t: Tpo) => setP({ ...p, mainTpos: p.mainTpos.includes(t) ? p.mainTpos.filter((x) => x !== t) : [...p.mainTpos, t] });

  const steps = [
    <div key="0" className="flex flex-1 flex-col">
      <div className="relative mx-auto mb-8 mt-4 grid w-full max-w-xs grid-cols-3 gap-2">
        {(
          [
            ["outer", "coat", ["camel"]],
            ["top", "knit", ["navy"]],
            ["bottom", "slacks", ["charcoal"]],
            ["top", "shirt", ["skyblue"]],
            ["bottom", "chino", ["beige"]],
            ["shoes", "derby", ["brown"]],
          ] as const
        ).map(([c, s, col], i) => (
          <div key={i} className="aspect-square rounded-2xl bg-panel" style={{ animation: `page-in .4s ${i * 60}ms ease-out both` }}>
            <Garment category={c} sub={s} colors={[...col]} className="h-full w-full p-[14%]" />
          </div>
        ))}
      </div>
      <AppGlyph className="mb-4 size-12" />
      <h1 className="text-[30px] font-bold leading-tight tracking-[-0.02em]">
        아침마다 뭐 입지,
        <br />
        이제 고민 끝.
      </h1>
      <p className="mt-3 text-[15px] leading-relaxed text-mute">날씨와 일정에 맞는 코디를 내 옷장에서 골라 드려요. 피부·헤어·운동 루틴까지 한곳에서 관리해요.</p>
    </div>,
    <div key="1" className="flex-1">
      <p className="text-[13px] font-semibold text-ac">1 / 4</p>
      <h2 className="mt-1 text-[26px] font-bold leading-tight">더위와 추위, 어느 쪽이에요?</h2>
      <p className="mt-2 text-[14px] text-mute">같은 기온이라도 체감은 사람마다 달라요. 옷 두께를 고를 때 반영해요.</p>
      <div className="mt-6 space-y-2">
        {COLD.map((o) => (
          <Option key={o.v} on={p.coldSensitivity === o.v} title={o.label} hint={o.hint} onClick={() => setP({ ...p, coldSensitivity: o.v })} />
        ))}
      </div>
    </div>,
    <div key="2" className="flex-1">
      <p className="text-[13px] font-semibold text-ac">2 / 4</p>
      <h2 className="mt-1 text-[26px] font-bold leading-tight">평소 어디에 입고 가요?</h2>
      <p className="mt-2 text-[14px] text-mute">출근 복장 기준에 맞춰 격식을 맞춰요.</p>
      <div className="mt-6 space-y-2">
        {DRESS.map((o) => (
          <Option key={o.v} on={p.dressCode === o.v} title={o.label} hint={o.hint} onClick={() => setP({ ...p, dressCode: o.v })} />
        ))}
      </div>
      <p className="mb-2 mt-6 text-[13px] text-mute">자주 있는 자리 (여러 개)</p>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(TPO_LABEL) as Tpo[]).map((t) => (
          <Chip key={t} on={p.mainTpos.includes(t)} onClick={() => toggleTpo(t)}>
            {TPO_LABEL[t]}
          </Chip>
        ))}
      </div>
    </div>,
    <div key="g" className="flex-1">
      <p className="text-[13px] font-semibold text-ac">3 / 4</p>
      <h2 className="mt-1 text-[26px] font-bold leading-tight">몸 관리 목표는요?</h2>
      <p className="mt-2 text-[14px] text-mute">운동 계획과 몸무게 변화 속도를 이 목표에 맞춰 봐 드려요.</p>
      <div className="mt-6 space-y-2">
        {(Object.keys(GOAL_LABEL) as Goal[]).map((g) => (
          <Option
            key={g}
            on={wp.goal === g}
            title={GOAL_LABEL[g]}
            hint={g === "muscle" ? "무게를 조금씩 올리는 근력 위주" : g === "fatloss" ? "근력 + 마무리 유산소" : "가볍게 꾸준히, 인터벌 포함"}
            onClick={() => setWp({ ...wp, goal: g })}
          />
        ))}
      </div>
      <p className="mb-2 mt-6 text-[13px] text-mute">일주일에 운동할 수 있는 날</p>
      <Seg value={wp.daysPerWeek} options={[2, 3, 4, 5].map((n) => ({ v: n, label: `${n}일` }))} onChange={(daysPerWeek) => setWp({ ...wp, daysPerWeek })} />
      <div className="mt-6 grid grid-cols-2 gap-2">
        <label className="block">
          <span className="mb-1 block text-[13px] text-mute">키 (cm, 선택)</span>
          <input
            inputMode="numeric"
            className={inputCls}
            value={p.height ?? ""}
            onChange={(e) => {
              const n = Number(e.target.value.replace(/[^0-9]/g, ""));
              setP({ ...p, height: n > 0 ? n : undefined });
            }}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-[13px] text-mute">몸무게 (kg, 선택)</span>
          <input
            inputMode="numeric"
            className={inputCls}
            value={p.weight ?? ""}
            onChange={(e) => {
              const n = Number(e.target.value.replace(/[^0-9]/g, ""));
              setP({ ...p, weight: n > 0 ? n : undefined });
            }}
          />
        </label>
      </div>
      <p className="mt-2 text-[12px] text-mute">사이즈 추천과 BMI 계산에만 쓰고, 이 기기 밖으로 나가지 않아요.</p>
    </div>,
    <div key="3" className="flex-1">
      <p className="text-[13px] font-semibold text-ac">4 / 4</p>
      <h2 className="mt-1 text-[26px] font-bold leading-tight">옷장은 어떻게 시작할까요?</h2>
      <p className="mt-2 text-[14px] text-mute">예시 옷 17벌과 기본 코디 8개로 먼저 둘러보고, 내 옷을 등록하면서 하나씩 지워도 돼요.</p>
      <div className="mt-6 space-y-2">
        <button onClick={() => finish(true)} className="lift flex w-full items-center gap-4 rounded-2xl border border-ink bg-ink p-4 text-left text-bg">
          <span className="grid size-12 shrink-0 grid-cols-2 gap-0.5 rounded-xl bg-bg/10 p-1">
            {(["navy", "beige", "white", "black"] as const).map((c, i) => (
              <span key={c} className="rounded-[4px]" style={{ background: ["#2b3a5c", "#d8c7a6", "#f7f7f5", "#1c1c1e"][i] }} />
            ))}
          </span>
          <span>
            <span className="block text-[16px] font-semibold">예시 옷장으로 둘러보기</span>
            <span className="text-[13px] opacity-70">추천</span>
          </span>
        </button>
        <button onClick={() => finish(false)} className="lift flex w-full items-center gap-4 rounded-2xl border border-line bg-card p-4 text-left">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-dashed border-line text-xl text-mute">+</span>
          <span>
            <span className="block text-[16px] font-semibold">빈 옷장에서 시작</span>
            <span className="text-[13px] text-mute">내 옷을 바로 등록할게요</span>
          </span>
        </button>
      </div>
    </div>,
  ];

  return (
    <div className="backdrop-in fixed inset-0 z-[60] flex items-stretch justify-center bg-bg lg:items-center lg:bg-black/40 lg:backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="mycodi 시작하기">
      <div className="pt-safe pb-safe sheet-in flex w-full max-w-md flex-col bg-bg px-6 lg:max-h-[86dvh] lg:min-h-[640px] lg:rounded-[28px] lg:px-8 lg:py-8 lg:shadow-2xl">
        <div className="flex h-12 items-center justify-between">
          <div className="flex gap-1.5" aria-hidden>
            {steps.map((_, i) => (
              <span key={i} className={`h-1.5 rounded-full transition-all ${i === step ? "w-6 bg-ink" : i < step ? "w-1.5 bg-ink" : "w-1.5 bg-line"}`} />
            ))}
          </div>
          {step < 4 && (
            <button className="min-h-11 px-1 text-[14px] text-mute" onClick={() => setDone(true)}>
              건너뛰기
            </button>
          )}
        </div>
        <div key={step} className="page-in flex flex-1 flex-col overflow-y-auto py-4">
          {steps[step]}
        </div>
        {step < 4 && (
          <div className="flex gap-2 pb-4 pt-2">
            {step > 0 && (
              <Button variant="ghost" className="w-24" onClick={() => setStep(step - 1)}>
                이전
              </Button>
            )}
            <Button className="flex-1" onClick={() => setStep(step + 1)}>
              {step === 0 ? "시작하기" : "다음"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
