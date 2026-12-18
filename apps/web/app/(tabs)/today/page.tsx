"use client";
import { TodayCare } from "@/components/TodayCare";
import { MissionCard } from "@/components/MissionCard";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  EVENT_INFO,
  TPO_LABEL,
  bandFor,
  commuteBrief,
  describeItem,
  effectiveTemp,
  sweatWarning,
  outfitItems,
  planToday,
  rankLooks,
  type Item,
  type OutfitPick,
  type Tpo,
  type Weather,
  unblockFor,
} from "@mycodi/engine";
import { OutfitBoard, itemToPiece } from "@/components/OutfitBoard";
import { ProductCard, ProductDetail } from "@/components/Product";
import { catalogToProduct, type Product } from "@/lib/shop-types";
import { useToast } from "@/components/Toast";
import { WeatherArt } from "@/components/WeatherArt";
import { Button, Card, Chip, Field, Page, SectionTitle, Sheet, inputCls } from "@/components/ui";
import { useCloset, useEvents, useManualWeather, useMorningPrep, useOutfits, usePrefs, useProfile, useWear } from "@/lib/data";
import { RateOutfit } from "@/components/RateOutfit";
import { ScentCard } from "@/components/ScentCard";
import { OotdButton } from "@/components/Ootd";
import { StartChecklist } from "@/components/StartChecklist";
import { ShareOutfitButton } from "@/components/ShareOutfit";
import { MorningCard, useMorningWindow } from "@/components/Morning";
import { addDays, todayStr, uid } from "@/lib/store";
import { loadForecastOnce, type Forecast } from "@/lib/weather";

const TPOS: Tpo[] = ["work", "casual", "date", "formal", "workout"];
const RANK = ["오늘의 추천", "두 번째 안", "세 번째 안"];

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

function sameSet(a: string[], b: string[]) {
  return a.length === b.length && a.every((x) => b.includes(x));
}

export default function TodayPage() {
  const [closet, , closetReady] = useCloset();
  const [profile] = useProfile();
  const [manual, setManual] = useManualWeather();
  const [outfits, setOutfits] = useOutfits();
  const { log, wear } = useWear();
  const prefs = usePrefs();
  const toast = useToast();
  const [fx, setFx] = useState<Forecast | null>(null);
  const [fxError, setFxError] = useState(false);
  const [tpo, setTpo] = useState<Tpo>(() => ([0, 6].includes(new Date().getDay()) ? "casual" : "work"));
  // 오늘이 중요한 날이면 그 자리에 맞는 코디부터
  const [events, , eventsReady] = useEvents();
  const eventTpoSet = useRef(false);
  useEffect(() => {
    if (!eventsReady || eventTpoSet.current) return;
    eventTpoSet.current = true;
    const e = events.find((x) => x.date === todayStr());
    if (e) setTpo(EVENT_INFO[e.kind].tpo);
  }, [events, eventsReady]);
  const [ai, setAi] = useState<{ key: string; picks: AiPick[] } | null>(null);
  const [aiState, setAiState] = useState<"idle" | "loading" | "error" | "off">("idle");
  const [aiMsg, setAiMsg] = useState("");
  const [editWeather, setEditWeatherRaw] = useState(false);
  // 직접 입력은 '이 날씨로 보기'를 눌러야 반영한다 (닫기는 취소)
  const [wDraft, setWDraft] = useState<typeof manual | null>(null);
  const setEditWeather = (open: boolean) => {
    setWDraft(null);
    setEditWeatherRaw(open);
  };
  const w = wDraft ?? manual;
  const today = todayStr();

  useEffect(() => {
    let alive = true;
    loadForecastOnce()
      .then((f) => alive && setFx(f))
      .catch(() => alive && setFxError(true));
    fetch("/api/status")
      .then((r) => r.json())
      .then((s: { claude: boolean; claudeMock?: boolean }) => {
        if (!alive) return;
        if (!s.claude && !s.claudeMock) setAiState("off");
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const weather: Weather | undefined = manual.enabled ? { tMin: manual.tMin, tMax: manual.tMax, rainProb: manual.rainProb } : fx?.today;

  // 오늘 입었다고 기록한 것 때문에 오늘 추천이 다시 섞이지 않게, 오늘 착용은 빼고 계산한다
  const planCloset = useMemo(() => closet.map((i) => (i.wornDates.includes(today) ? { ...i, wornDates: i.wornDates.filter((d) => d !== today) } : i)), [closet, today]);
  const plan = useMemo(() => (weather && closetReady ? planToday(planCloset, { weather, tpo, today, prefs }, profile) : null), [weather, planCloset, closetReady, tpo, today, profile, prefs]);
  const fixes = useMemo(() => (plan && plan.picks.length === 0 && weather ? unblockFor(closet, { weather, tpo, today }, profile).map(catalogToProduct) : []), [plan, closet, weather, tpo, today, profile]);
  const [product, setProduct] = useState<Product | null>(null);
  const planKey = plan ? `${tpo}:${weather?.tMin}:${weather?.tMax}:${plan.candidates.map((c) => c.top.id + c.bottom.id).join()}` : "";

  const shown: { pick: OutfitPick; title: string; why?: string }[] = useMemo(() => {
    if (!plan) return [];
    if (ai && ai.key === planKey && ai.picks.length > 0)
      return ai.picks.map((p) => ({ pick: plan.candidates[p.index]!, title: p.title, why: p.why })).filter((x) => x.pick);
    return plan.picks.map((p, i) => ({ pick: p, title: RANK[i]! }));
  }, [plan, ai, planKey]);

  const looks = useMemo(() => (plan ? rankLooks(closet, { temp: plan.temp, tpo }).filter((m) => m.owned === m.total).slice(0, 4) : []), [plan, closet, tpo]);

  const todayEntry = log[today];
  const byId = useMemo(() => new Map(closet.map((i) => [i.id, i])), [closet]);
  const todayItems = (todayEntry?.itemIds ?? []).map((id) => byId.get(id)).filter((x): x is Item => !!x);
  const yesterday = addDays(today, -1);
  const [keepY, setKeepY] = useState(false);
  const morning = useMorningWindow();
  const [prep] = useMorningPrep();
  const todayBoard = useRef<HTMLDivElement>(null);
  const yItems = (log[yesterday]?.itemIds ?? []).map((id) => byId.get(id)).filter((x): x is Item => !!x);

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

  // 누른 뒤 화면이 바뀌는 사이 두 번째 탭이 다른 카드를 누르지 않게 잠깐 막는다
  const lastWear = useRef(0);
  function wearPick(ids: string[], title: string) {
    if (Date.now() - lastWear.current < 700) return;
    lastWear.current = Date.now();
    const prev = log[today];
    if (prev && sameSet(prev.itemIds, ids)) {
      wear(today, null);
      toast("오늘 착용 기록을 지웠어요", { label: "되돌리기", run: () => wear(today, prev) });
      return;
    }
    wear(today, { itemIds: ids, title, tpo, temp: plan?.temp });
    toast("오늘 입은 옷으로 기록했어요", { label: "되돌리기", run: () => wear(today, prev ?? null) });
  }

  function savePick(ids: string[], title: string) {
    if (outfits.some((o) => sameSet(o.itemIds, ids))) return toast("이미 내 코디에 있어요");
    setOutfits((os) => [{ id: uid(), title: title === RANK[0] || RANK.includes(title) ? `${TPO_LABEL[tpo]} ${today.slice(5).replace("-", "/")}` : title, itemIds: ids, createdAt: new Date().toISOString() }, ...os]);
    toast("내 코디에 저장했어요");
  }

  const tomorrowBand = fx ? bandFor(effectiveTemp(fx.tomorrow, profile.coldSensitivity)) : null;
  const dateLabel = new Date().toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "long" });
  const commute = fx?.hours && !manual.enabled ? commuteBrief(fx.hours, today, prep.leaveAt) : undefined;
  const sky = manual.enabled ? (manual.rainProb >= 60 ? "비" : "맑음") : fx?.sky ?? "";

  return (
    <Page
      title="오늘"
      right={
        <Link href="/me" className="flex min-h-11 items-center rounded-full bg-panel px-3.5 text-sm lg:hidden">
          내 정보
        </Link>
      }
    >
      {/* 날씨 */}
      <section className="mb-4 overflow-hidden rounded-[28px] bg-[linear-gradient(140deg,#1d2130,#101217_70%)] text-white ring-1 ring-white/5">
        <div className="grid grid-cols-1 gap-0 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div className="relative p-5 lg:p-7">
            <div className="flex items-start justify-between gap-3">
              <p className="text-[0.875rem] opacity-70">
                {dateLabel}
                <br />
                {manual.enabled ? "직접 입력한 날씨" : fx ? `${fx.place} · ${fx.sky}` : fxError ? "날씨를 못 불러옴" : "날씨 불러오는 중"}
              </p>
              <button onClick={() => setEditWeather(true)} className="min-h-10 shrink-0 rounded-full bg-white/15 px-3.5 text-[0.8125rem] font-medium">
                {manual.enabled ? "수정" : "직접 입력"}
              </button>
            </div>
            <div className="mt-4 flex items-end gap-4">
              <p className="text-[3.5rem] font-semibold leading-none tracking-[-0.04em] tabular-nums lg:text-[4.5rem]">{weather ? `${weather.tMin}°` : "—"}</p>
              {weather && (
                // 큰 글씨에서도 '→ 최고'와 '강수'가 각각 한 덩어리로 줄바꿈되게 (글자 단위로 세로로 흩어지지 않게)
                <p className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1 pb-1.5 text-[1.375rem] font-medium leading-none opacity-80 tabular-nums lg:text-[1.75rem]">
                  <span className="whitespace-nowrap">→ {weather.tMax}°</span>
                  <span className="whitespace-nowrap text-[0.875rem] font-normal opacity-80">강수 {weather.rainProb}%</span>
                </p>
              )}
              <WeatherArt sky={sky} className="pointer-events-none ml-auto h-20 w-20 shrink-0 md:hidden" />
            </div>
            {commute && (
              <div className="mt-4">
                <dl className="grid grid-cols-3 gap-1.5 text-center">
                  {(
                    [
                      ["출근", commute.go],
                      ["점심", commute.lunch],
                      ["퇴근", commute.back],
                    ] as const
                  ).map(([label, h]) => (
                    <div key={label} className="rounded-2xl bg-white/10 px-2 py-2">
                      <dt className="text-[0.75rem] opacity-70 tabular-nums">
                        {label} {h.hour}시
                      </dt>
                      <dd className="text-[1.0625rem] font-semibold tabular-nums">
                        {h.temp}°{h.rain >= 50 && <span className="ml-1 text-[0.75rem] font-normal opacity-80">☂︎{h.rain}%</span>}
                      </dd>
                    </div>
                  ))}
                </dl>
                {commute.notes.length > 0 && <p className="mt-2 text-[0.8125rem] opacity-80">{commute.notes.join(" · ")}</p>}
              </div>
            )}
          </div>
          <div className="relative border-t border-white/10 p-5 md:border-l md:border-t-0 lg:p-7">
            <WeatherArt sky={sky} className="pointer-events-none absolute right-4 top-4 hidden h-24 w-24 md:block" />
            {plan ? (
              <>
                <p className="text-[0.8125rem] opacity-60">기준 기온</p>
                <p className="text-[1.375rem] font-semibold tabular-nums">
                  {plan.temp}° <span className="text-[0.9375rem] font-normal opacity-80">{plan.band.label}</span>
                </p>
                <p className="mt-1 max-w-[18rem] text-[0.9375rem] opacity-90">{plan.band.examples}</p>
                {plan.notes.length > 0 && (
                  <ul className="mt-2 space-y-0.5 text-[0.8125rem] opacity-70">
                    {plan.notes.map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                )}
              </>
            ) : fxError && !manual.enabled ? (
              <p className="text-[0.875rem] opacity-80 md:pr-28">날씨 서버에 연결하지 못했습니다. 기온을 직접 넣으면 바로 추천합니다.</p>
            ) : (
              <div className="h-20 animate-pulse rounded-2xl bg-white/10" />
            )}
            {fx && tomorrowBand && (
              <p className="mt-3 border-t border-white/10 pt-3 text-[0.8125rem] opacity-70">
                내일 {fx.tomorrow.tMin}°→{fx.tomorrow.tMax}° · {tomorrowBand.examples}
                {fx.tomorrow.rainProb >= 60 ? ` · 비 ${fx.tomorrow.rainProb}%` : ""}
              </p>
            )}
          </div>
        </div>
      </section>

      <TodayCare onWorkout={() => setTpo("workout")} />
      <MissionCard className="mb-4 lg:max-w-3xl" />
      {morning && <MorningCard compact className="mb-4 lg:max-w-3xl" />}

      <div className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0">
        {TPOS.map((t) => (
          <Chip key={t} on={tpo === t} onClick={() => setTpo(t)}>
            {TPO_LABEL[t]}
          </Chip>
        ))}
      </div>

      {yItems.length >= 2 && (!log[yesterday]?.rating || keepY) && !todayEntry && (
        <Card className="mb-5 flex items-center gap-4">
          <OutfitBoard pieces={yItems.map(itemToPiece)} className="w-20 shrink-0 sm:w-24" />
          <div className="min-w-0 flex-1">
            <p className="text-[0.8125rem] text-mute">어제 입은 코디</p>
            <p className="truncate text-[0.9375rem] font-semibold">{log[yesterday]?.title || yItems.map((i) => i.name).join(" · ")}</p>
            <RateOutfit date={yesterday} className="mt-2" onRate={() => setKeepY(true)} />
          </div>
        </Card>
      )}

      {todayItems.length >= 2 && (
        <Card className="mb-5">
          <div className="flex items-center gap-4">
            <div ref={todayBoard} className="w-24 shrink-0 sm:w-36">
              <OutfitBoard pieces={todayItems.map(itemToPiece)} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[0.8125rem] font-semibold text-ac">오늘 입은 코디</p>
              <p className="truncate text-[1.0625rem] font-bold">{todayEntry?.title ?? "기록됨"}</p>
              <p className="line-clamp-2 text-[0.8125rem] text-mute">{todayItems.map((i) => i.name).join(" · ")}</p>
            </div>
          </div>
          <RateOutfit date={today} className="mt-3" />
          <div className="mt-1 flex flex-wrap items-center gap-x-4">
            <OotdButton date={today} />
            <ShareOutfitButton boardRef={todayBoard} title={todayEntry?.title || "오늘의 코디"} sub={todayItems.map((i) => i.name).join(" · ")} />
            <button onClick={() => wearPick(todayEntry!.itemIds, todayEntry!.title ?? "")} className="ml-auto min-h-9 text-[0.8125rem] text-mute">
              취소
            </button>
          </div>
        </Card>
      )}

      {plan && plan.picks.length === 0 && (
        <Card className="mb-3">
          <p className="font-semibold">지금 옷장으로는 이 조건의 코디가 안 나옵니다.</p>
          <ul className="mt-2 list-disc pl-5 text-sm text-mute">
            {plan.missing.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
          {fixes.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 text-[0.875rem] font-semibold">이 중 하나만 있으면 오늘 코디가 나와요</p>
              <ul className="grid grid-cols-3 gap-2.5 lg:max-w-xl">
                {fixes.map((p) => (
                  <li key={p.id} className="min-w-0">
                    <ProductCard p={p} onOpen={() => setProduct(p)} />
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="mt-3 flex gap-2">
            <Link href="/closet" className="flex min-h-11 items-center rounded-2xl bg-ink px-4 text-[0.9375rem] font-semibold text-bg">
              옷 등록하기
            </Link>
            <Link href="/shop" className="flex min-h-11 items-center rounded-2xl bg-panel px-4 text-[0.9375rem] font-semibold">
              빈칸 보기
            </Link>
          </div>
        </Card>
      )}

      {!plan && !fxError && (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <li key={i} className="h-80 animate-pulse rounded-[24px] bg-panel" />
          ))}
        </ul>
      )}

      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {shown.map(({ pick, title, why }, i) => {
          const items = outfitItems(pick);
          const ids = items.map((x) => x.id);
          const worn = !!todayEntry && sameSet(todayEntry.itemIds, ids);
          return (
            <li key={ids.join()} className={i === 0 ? "md:col-span-2 xl:col-span-1" : ""}>
              <article className={`flex h-full flex-col rounded-[24px] border bg-card p-3 lg:p-4 ${worn ? "border-ac ring-2 ring-ac" : "border-line/70"}`}>
                <div className="mb-2.5 flex items-baseline justify-between gap-2 px-1">
                  <h2 className="truncate text-[1.125rem] font-bold">{title}</h2>
                  <span className="shrink-0 rounded-full bg-panel px-2 py-0.5 text-[0.75rem] font-semibold text-mute tabular-nums">{Math.round(pick.score * 100)}점</span>
                </div>
                <OutfitBoard pieces={items.map(itemToPiece)} />
                <p className="mt-2.5 px-1 text-[0.8125rem] text-mute">{items.map((it) => it.name).join(" · ")}</p>
                {why ? (
                  <p className="mt-1.5 px-1 text-[0.9375rem]">{why}</p>
                ) : (
                  <ul className="mt-1.5 space-y-0.5 px-1 text-[0.875rem]">
                    {pick.reasons.slice(0, 2).map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                )}
                {weather && (() => {
                  const sw = sweatWarning(pick, weather, tpo === "workout");
                  return sw && <p className="mt-1.5 px-1 text-[0.8125rem] text-warn">{sw}</p>;
                })()}
                <div className="mt-auto flex gap-2 pt-3">
                  <Button variant={worn ? "accent" : i === 0 ? "primary" : "ghost"} className="flex-1" onClick={() => wearPick(ids, title)}>
                    {worn ? "오늘 입는 중 ✓" : "이거 입을게"}
                  </Button>
                  <Button variant="ghost" onClick={() => savePick(ids, title)} aria-label="내 코디에 저장">
                    저장
                  </Button>
                </div>
              </article>
            </li>
          );
        })}
      </ul>

      {plan && plan.candidates.length > 3 && aiState !== "off" && (
        <div className="mt-3 lg:max-w-md">
          <Button variant="accent" className="w-full" onClick={askAi} disabled={aiState === "loading"}>
            {aiState === "loading" ? "스타일리스트가 고르는 중…" : ai?.key === planKey ? "다시 골라 달라고 하기" : "AI 스타일리스트에게 골라 달라고 하기"}
          </Button>
          {aiState === "error" && <p className="mt-2 text-sm text-warn">{aiMsg}</p>}
        </div>
      )}

      <div className="mb-3 mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2 lg:items-start lg:gap-5">
        <StartChecklist />
        {plan && weather && <ScentCard temp={plan.temp} tpo={tpo} humidity={weather.humidity} />}
      </div>

      <Link href="/plan" className="lift mt-6 flex items-center gap-4 rounded-[24px] border border-line/70 bg-card p-4 lg:p-5">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-acbg text-ac">
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4 5h16v15H4zM4 9h16M8 3v4M16 3v4M7.5 13h3v4h-3zM13.5 13h3v4h-3z" />
          </svg>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[1rem] font-bold">이번 주 코디 미리 짜기</span>
        </span>
        <span className="text-mute" aria-hidden>
          →
        </span>
      </Link>

      {looks.length > 0 && (
        <>
          <SectionTitle
            right={
              <Link href="/looks" className="text-[0.875rem] font-semibold text-ac">
                룩북 전체
              </Link>
            }
          >
            이 날씨에 입기 좋은 룩
          </SectionTitle>
          <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
            {looks.map((m) => {
              const ids = m.pieces.map((p) => p.item!.id);
              return (
                <li key={m.look.id} className="w-60 shrink-0 snap-start lg:w-auto">
                  <div className="rounded-[22px] border border-line/70 bg-card p-2.5">
                    <OutfitBoard pieces={m.pieces.map((p) => itemToPiece(p.item!))} />
                    <p className="mt-2 truncate px-1 font-semibold">{m.look.title}</p>
                    <Button variant="ghost" className="mt-2 w-full" onClick={() => wearPick(ids, m.look.title)}>
                      {todayEntry && sameSet(todayEntry.itemIds, ids) ? "오늘 입는 중 ✓" : "이거 입을게"}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <Sheet open={editWeather} onClose={() => setEditWeather(false)} title="날씨 직접 입력">
        <div className="grid grid-cols-3 gap-2">
          <Field label="최저 °C">
            <NumInput value={w.tMin} signed min={-40} max={50} onChange={(n) => setWDraft({ ...w, tMin: n })} label="최저 기온" />
          </Field>
          <Field label="최고 °C">
            <NumInput value={w.tMax} signed min={-40} max={50} onChange={(n) => setWDraft({ ...w, tMax: n })} label="최고 기온" />
          </Field>
          <Field label="강수 %">
            <NumInput value={w.rainProb} min={0} max={100} onChange={(n) => setWDraft({ ...w, rainProb: n })} label="강수 확률" />
          </Field>
        </div>
        <div className="mt-4 flex gap-2">
          <Button
            className="flex-1"
            onClick={() => {
              // 최저·최고를 거꾸로 넣었으면 바로잡는다
              const lo = Math.min(w.tMin, w.tMax);
              const hi = Math.max(w.tMin, w.tMax);
              setManual({ ...w, tMin: lo, tMax: hi, enabled: true });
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
      <Sheet wide open={product !== null} onClose={() => setProduct(null)} title="상품 정보">
        {product && <ProductDetail key={product.id} p={product} mock onAdded={() => setProduct(null)} onOpenOther={setProduct} />}
      </Sheet>
    </Page>
  );
}

/**
 * 숫자 칸: 입력 중엔 글자 그대로 두고(비우기·"-" 허용) 숫자가 되면 반영한다.
 * 아이폰 숫자 키패드엔 마이너스가 없어서 signed 면 ± 버튼을 붙인다.
 */
function NumInput({ value, onChange, min, max, signed, label }: { value: number; onChange: (n: number) => void; min: number; max: number; signed?: boolean; label: string }) {
  const [text, setText] = useState<string | null>(null);
  const shown = text ?? String(value);
  const commit = (t: string) => {
    setText(t);
    const n = Number(t);
    if (t.trim() !== "" && t !== "-" && Number.isFinite(n)) onChange(Math.max(min, Math.min(max, Math.round(n))));
  };
  return (
    <div className="flex gap-1">
      {signed && (
        <button type="button" aria-label={`${label} 부호 바꾸기`} className="min-h-11 shrink-0 rounded-xl bg-panel px-2.5 text-[0.9375rem] font-semibold" onClick={() => commit(shown.startsWith("-") ? shown.slice(1) : `-${shown}`)}>
          ±
        </button>
      )}
      <input
        type="text"
        inputMode="numeric"
        aria-label={label}
        className={`${inputCls} min-w-0`}
        value={shown}
        onChange={(e) => commit(e.target.value.replace(/[^\d-]/g, ""))}
        onBlur={() => setText(null)}
      />
    </div>
  );
}
