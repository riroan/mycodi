"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  TPO_LABEL,
  bandFor,
  describeItem,
  effectiveTemp,
  outfitItems,
  planToday,
  type OutfitPick,
  type Tpo,
  type Weather,
} from "@mycodi/engine";
import { ItemThumb } from "@/components/ItemThumb";
import { Button, Card, Chip, Field, Page, Sheet, inputCls } from "@/components/ui";
import { useCloset, useManualWeather, useProfile } from "@/lib/data";
import { todayStr } from "@/lib/store";
import { loadForecastOnce, type Forecast } from "@/lib/weather";

const TPOS: Tpo[] = ["work", "casual", "date", "formal", "workout"];

interface AiPick {
  index: number;
  title: string;
  why: string;
}

function weatherLine(w: Weather): string {
  const parts = [`최저 ${w.tMin}°, 최고 ${w.tMax}°`, `강수 확률 ${w.rainProb}%`];
  if (w.wind !== undefined) parts.push(`바람 ${Math.round(w.wind)}m/s`);
  return parts.join(", ");
}

export default function TodayPage() {
  const [closet, setCloset, closetReady] = useCloset();
  const [profile] = useProfile();
  const [manual, setManual] = useManualWeather();
  const [fx, setFx] = useState<Forecast | null>(null);
  const [fxError, setFxError] = useState(false);
  const [tpo, setTpo] = useState<Tpo>(() => ([0, 6].includes(new Date().getDay()) ? "casual" : "work"));
  const [ai, setAi] = useState<{ key: string; picks: AiPick[] } | null>(null);
  const [aiState, setAiState] = useState<"idle" | "loading" | "error" | "off">("idle");
  const [aiMsg, setAiMsg] = useState("");
  const [editWeather, setEditWeather] = useState(false);
  const today = todayStr();

  useEffect(() => {
    let alive = true;
    loadForecastOnce()
      .then((f) => alive && setFx(f))
      .catch(() => alive && setFxError(true));
    fetch("/api/status")
      .then((r) => r.json())
      .then((s: { claude: boolean }) => alive && !s.claude && setAiState("off"))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const weather: Weather | undefined = manual.enabled
    ? { tMin: manual.tMin, tMax: manual.tMax, rainProb: manual.rainProb }
    : fx?.today;

  const plan = useMemo(() => (weather && closetReady ? planToday(closet, { weather, tpo, today }, profile) : null), [weather, closet, closetReady, tpo, today, profile]);
  const planKey = plan ? `${tpo}:${weather?.tMin}:${weather?.tMax}:${plan.candidates.map((c) => c.top.id + c.bottom.id).join()}` : "";

  // AI가 고른 순서가 있으면 그걸 보여 주고, 없으면 규칙 엔진의 3개
  const shown: { pick: OutfitPick; title: string; why?: string }[] = useMemo(() => {
    if (!plan) return [];
    if (ai && ai.key === planKey && ai.picks.length > 0)
      return ai.picks.map((p) => ({ pick: plan.candidates[p.index]!, title: p.title, why: p.why })).filter((x) => x.pick);
    return plan.picks.map((p, i) => ({ pick: p, title: ["오늘의 추천", "두 번째 안", "세 번째 안"][i]! }));
  }, [plan, ai, planKey]);

  async function askAi() {
    if (!plan || !weather) return;
    setAiState("loading");
    setAiMsg("");
    try {
      const res = await fetch("/api/outfit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          weatherText: `${weatherLine(weather)}. 기준 기온 ${plan.temp}° (${plan.band.label}). ${plan.notes.join(" ")}`,
          tpoLabel: TPO_LABEL[tpo],
          profileText: [
            profile.height && `키 ${profile.height}cm`,
            profile.weight && `몸무게 ${profile.weight}kg`,
            profile.coldSensitivity > 0 ? "추위를 탐" : profile.coldSensitivity < 0 ? "더위를 탐" : "",
            { none: "복장 자유", bizcasual: "비즈니스 캐주얼 회사", suit: "정장 회사" }[profile.dressCode],
          ]
            .filter(Boolean)
            .join(", "),
          candidates: plan.candidates.map((c) => outfitItems(c).map(describeItem).join(" + ")),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "실패");
      setAi({ key: planKey, picks: data.picks });
      setAiState("idle");
    } catch (e) {
      setAiState("error");
      setAiMsg(e instanceof Error ? e.message : "실패");
    }
  }

  const wornToday = (p: OutfitPick) => outfitItems(p).every((i) => i.wornDates.includes(today));

  function wear(p: OutfitPick) {
    const ids = new Set(outfitItems(p).map((i) => i.id));
    const already = wornToday(p);
    setCloset((prev) =>
      prev.map((i) => {
        // 오늘 다른 코디를 골랐다면 그 기록은 지운다
        const without = i.wornDates.filter((d) => d !== today);
        if (already) return ids.has(i.id) ? { ...i, wornDates: without } : i;
        return { ...i, wornDates: ids.has(i.id) ? [...without, today] : without };
      }),
    );
  }

  const tomorrowBand = fx ? bandFor(effectiveTemp(fx.tomorrow, profile.coldSensitivity)) : null;
  const dateLabel = new Date().toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "short" });

  return (
    <Page
      title="오늘"
      right={
        <Link href="/me" className="flex min-h-11 items-center rounded-full bg-panel px-3.5 text-sm">
          내 정보
        </Link>
      }
    >
      <Card className="mb-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-mute">
              {dateLabel} · {manual.enabled ? "직접 입력" : fx ? `${fx.place} ${fx.sky}` : fxError ? "날씨를 못 불러옴" : "날씨 불러오는 중"}
            </p>
            <p className="mt-1 text-[40px] font-semibold leading-none tracking-tight tabular-nums">
              {weather ? (
                <>
                  {weather.tMin}°<span className="text-mute"> → </span>
                  {weather.tMax}°
                </>
              ) : (
                "—"
              )}
            </p>
          </div>
          <button onClick={() => setEditWeather(true)} className="min-h-11 shrink-0 rounded-full bg-panel px-3.5 text-sm">
            {manual.enabled ? "수정" : "직접 입력"}
          </button>
        </div>
        {plan && (
          <ul className="mt-3 space-y-1 text-[14px]">
            <li>
              기준 기온 <b className="tabular-nums">{plan.temp}°</b> · {plan.band.label}: {plan.band.examples}
            </li>
            {plan.notes.map((n) => (
              <li key={n} className="text-mute">
                {n}
              </li>
            ))}
          </ul>
        )}
        {fxError && !manual.enabled && (
          <p className="mt-3 text-sm text-warn">날씨 서버에 연결하지 못했습니다. 오른쪽 위에서 기온을 직접 넣어 주세요.</p>
        )}
      </Card>

      <div className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4">
        {TPOS.map((t) => (
          <Chip key={t} on={tpo === t} onClick={() => setTpo(t)}>
            {TPO_LABEL[t]}
          </Chip>
        ))}
      </div>

      {plan && plan.picks.length === 0 && (
        <Card className="mb-3">
          <p className="font-semibold">지금 옷장으로는 이 조건의 코디가 안 나옵니다.</p>
          <ul className="mt-2 list-disc pl-5 text-sm text-mute">
            {plan.missing.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
          <div className="mt-3 flex gap-2">
            <Link href="/closet" className="flex min-h-11 items-center rounded-2xl bg-ink px-4 text-[15px] font-semibold text-bg">
              옷 등록하기
            </Link>
            <Link href="/shop" className="flex min-h-11 items-center rounded-2xl bg-panel px-4 text-[15px] font-semibold">
              빈칸 보기
            </Link>
          </div>
        </Card>
      )}

      <div className="space-y-3">
        {shown.map(({ pick, title, why }, i) => {
          const items = outfitItems(pick);
          const worn = wornToday(pick);
          return (
            <Card key={items.map((x) => x.id).join()} className={worn ? "ring-2 ring-ac" : ""}>
              <div className="mb-2 flex items-baseline justify-between gap-2">
                <h2 className="text-[17px] font-bold">{title}</h2>
                <span className="text-xs text-mute tabular-nums">{Math.round(pick.score * 100)}점</span>
              </div>
              <div className={`grid gap-2 ${items.length === 4 ? "grid-cols-4" : "grid-cols-3"}`}>
                {items.map((it) => (
                  <figure key={it.id} className="min-w-0">
                    <ItemThumb item={it} className="aspect-square" />
                    <figcaption className="mt-1 truncate text-[12px] text-mute">{it.name}</figcaption>
                  </figure>
                ))}
              </div>
              {why ? (
                <p className="mt-2 text-[14px]">{why}</p>
              ) : (
                <ul className="mt-2 space-y-0.5 text-[13px] text-mute">
                  {pick.reasons.slice(0, 3).map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              )}
              <Button variant={worn ? "ghost" : i === 0 ? "primary" : "ghost"} className="mt-3 w-full" onClick={() => wear(pick)}>
                {worn ? "오늘 입은 옷에서 빼기" : "이거 입을게"}
              </Button>
            </Card>
          );
        })}
      </div>

      {plan && plan.candidates.length > 3 && aiState !== "off" && (
        <div className="mt-3">
          <Button variant="accent" className="w-full" onClick={askAi} disabled={aiState === "loading"}>
            {aiState === "loading" ? "스타일리스트가 고르는 중…" : ai?.key === planKey ? "다시 골라 달라고 하기" : "AI 스타일리스트에게 골라 달라고 하기"}
          </Button>
          {aiState === "error" && <p className="mt-2 text-sm text-warn">{aiMsg}</p>}
        </div>
      )}
      {aiState === "off" && <p className="mt-3 text-[13px] text-mute">ANTHROPIC_API_KEY를 설정하면 AI가 후보 중에서 골라 이유를 설명합니다. 지금은 규칙 엔진 결과입니다.</p>}

      {fx && tomorrowBand && (
        <Card className="mt-3">
          <p className="text-sm text-mute">내일</p>
          <p className="mt-0.5 text-[15px]">
            <b className="tabular-nums">
              {fx.tomorrow.tMin}° → {fx.tomorrow.tMax}°
            </b>{" "}
            · {tomorrowBand.examples}
            {fx.tomorrow.rainProb >= 60 ? ` · 비 ${fx.tomorrow.rainProb}%` : ""}
          </p>
        </Card>
      )}

      <Sheet open={editWeather} onClose={() => setEditWeather(false)} title="날씨 직접 입력">
        <div className="grid grid-cols-3 gap-2">
          <Field label="최저 °C">
            <input type="number" inputMode="numeric" className={inputCls} value={manual.tMin} onChange={(e) => setManual({ ...manual, tMin: Number(e.target.value) })} />
          </Field>
          <Field label="최고 °C">
            <input type="number" inputMode="numeric" className={inputCls} value={manual.tMax} onChange={(e) => setManual({ ...manual, tMax: Number(e.target.value) })} />
          </Field>
          <Field label="강수 %">
            <input type="number" inputMode="numeric" className={inputCls} value={manual.rainProb} onChange={(e) => setManual({ ...manual, rainProb: Number(e.target.value) })} />
          </Field>
        </div>
        <div className="mt-4 flex gap-2">
          <Button
            className="flex-1"
            onClick={() => {
              setManual({ ...manual, enabled: true });
              setEditWeather(false);
            }}
          >
            이 날씨로 보기
          </Button>
          {manual.enabled && (
            <Button
              variant="ghost"
              onClick={() => {
                setManual({ ...manual, enabled: false });
                setEditWeather(false);
              }}
            >
              예보로 돌아가기
            </Button>
          )}
        </div>
      </Sheet>
    </Page>
  );
}
