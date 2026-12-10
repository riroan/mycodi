"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { EVENT_INFO, TPO_LABEL, eventName, mondayIndex, outfitItems, planWeek, unblockFor, weeklyPlan, type Tpo } from "@mycodi/engine";
import { ProductCard, ProductDetail, ProductImage } from "@/components/Product";
import { catalogToProduct, type Product } from "@/lib/shop-types";
import { OutfitBoard, itemToPiece } from "@/components/OutfitBoard";
import { useToast } from "@/components/Toast";
import { WeatherArt } from "@/components/WeatherArt";
import { CalendarImport, eventsFrom } from "@/components/CalendarImport";
import { Button, Card, Empty, Page, Sheet } from "@/components/ui";
import { useCloset, useOutfits, usePrefs, useProfile, useEvents, useWear, useWorkoutProfile } from "@/lib/data";
import { todayStr, uid, useStored } from "@/lib/store";
import { loadForecastOnce, type Forecast } from "@/lib/weather";

const TPOS: Tpo[] = ["work", "casual", "date", "formal", "workout"];
const DOW = "일월화수목금토";

function defaultTpo(date: string, mainTpos: Tpo[]): Tpo {
  const dow = new Date(date + "T00:00:00").getDay();
  if (dow === 0 || dow === 6) return "casual";
  return mainTpos.includes("work") ? "work" : (mainTpos[0] ?? "casual");
}

export default function PlanPage() {
  const today = todayStr();
  const [closet, , closetReady] = useCloset();
  const [profile] = useProfile();
  const [, setOutfits] = useOutfits();
  const { log, wear } = useWear();
  const prefs = usePrefs();
  const toast = useToast();
  const [wp] = useWorkoutProfile();
  const sessions = useMemo(() => new Map(weeklyPlan(wp).map((s) => [s.weekday, s.title])), [wp]);
  const [events, setEvents] = useEvents();
  const [calOpen, setCalOpen] = useState(false);
  const [calNote, setCalNote] = useStored<Record<string, string>>("weekCalNote", {});
  const eventOn = useMemo(() => new Map(events.map((e) => [e.date, e])), [events]);
  const [tpoOverride, setTpoOverride] = useStored<Record<string, Tpo>>("weekTpo", {});
  const [skip, setSkip] = useState<Record<string, number>>({});
  const [fc, setFc] = useState<Forecast | null>(null);
  const [err, setErr] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);

  useEffect(() => {
    const sp = new URLSearchParams(location.search);
    if (sp.get("cal")) {
      setCalOpen(true);
      history.replaceState(null, "", "/plan");
    }
    const on = () => setCalOpen(true);
    window.addEventListener("mycodi:cal", on);
    return () => window.removeEventListener("mycodi:cal", on);
  }, []);

  useEffect(() => {
    loadForecastOnce()
      .then(setFc)
      .catch(() => setErr(true));
  }, []);

  const days = useMemo(
    () => (fc?.days ?? []).filter((d) => d.date >= today).slice(0, 7).map((d) => ({ ...d, tpo: tpoOverride[d.date] ?? (eventOn.has(d.date) ? EVENT_INFO[eventOn.get(d.date)!.kind].tpo : defaultTpo(d.date, profile.mainTpos)) })),
    [fc, today, tpoOverride, profile.mainTpos, eventOn],
  );
  const plan = useMemo(() => (closetReady && days.length ? planWeek(closet, days, profile, skip, prefs) : []), [closet, closetReady, days, profile, skip, prefs]);
  // 코디가 안 나오는 날: 하나만 사면 해결되는 상품 (날마다 한 개)
  const fixes = useMemo(() => {
    const m = new Map<string, Product>();
    for (const d of plan) {
      if (d.pick) continue;
      const f = unblockFor(closet, { weather: d.weather, tpo: d.tpo, today: d.date }, profile, 1)[0];
      if (f) m.set(d.date, catalogToProduct(f));
    }
    return m;
  }, [plan, closet, profile]);
  const [product, setProduct] = useState<Product | null>(null);
  // 여러 날을 한 번에 해결하는 상품
  const topFix = useMemo(() => {
    const count = new Map<string, { p: Product; n: number }>();
    for (const p of fixes.values()) count.set(p.id, { p, n: (count.get(p.id)?.n ?? 0) + 1 });
    return [...count.values()].sort((a, b) => b.n - a.n)[0];
  }, [fixes]);

  function wearToday(ids: string[], title: string) {
    const prev = log[today];
    wear(today, { itemIds: ids, title });
    toast("오늘 입은 옷으로 기록했어요", { label: "되돌리기", run: () => wear(today, prev ?? null) });
  }

  function save(ids: string[], title: string) {
    setOutfits((o) => [{ id: uid(), title, itemIds: ids, createdAt: new Date().toISOString() }, ...o]);
    toast("내 코디에 저장했어요");
  }

  return (
    <Page
      title="이번 주 코디"
      sub={
        <p className="text-[14px] text-mute">
          일주일 예보와 요일별 일정에 맞춰, 같은 상의가 겹치지 않게 짰어요. 자리를 바꾸거나 다른 코디로 돌려 보세요.
          {fc?.mock && <span className="mt-1 block font-semibold text-warn">예보를 불러오지 못해 서울 평년 날씨로 만든 예시예요.</span>}
        </p>
      }
      right={
        <div className="flex gap-2">
          <button onClick={() => setCalOpen(true)} className="flex min-h-11 items-center rounded-full bg-panel px-3.5 text-sm">
            <span className="sm:hidden">일정</span>
            <span className="hidden sm:inline">일정 가져오기</span>
          </button>
          <Link href="/trip" className="flex min-h-11 items-center rounded-full bg-panel px-3.5 text-sm">
            <span className="sm:hidden">여행</span>
            <span className="hidden sm:inline">여행 짐 싸기</span>
          </Link>
        </div>
      }
    >
      {err && !fc ? (
        <Empty title="예보를 불러오지 못했어요" body="네트워크를 확인하고 다시 열어 주세요. 오늘 하루는 오늘 탭에서 날씨를 직접 넣을 수 있어요." />
      ) : !fc ? (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <li key={i} className="h-[420px] animate-pulse rounded-[24px] bg-panel" />
          ))}
        </ul>
      ) : (
        <>
        {topFix && topFix.n >= 2 && (
          <button onClick={() => setProduct(topFix.p)} className="lift mb-4 flex w-full items-center gap-3 rounded-[24px] bg-acbg p-3 text-left lg:max-w-2xl">
            <ProductImage p={topFix.p} className="size-16 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] text-mute">코디가 안 나오는 날이 {fixes.size}일 있어요</span>
              <span className="block text-[15px] font-semibold">
                {topFix.p.name} 하나면 <b className="text-ac">{topFix.n}일</b>이 해결돼요
              </span>
            </span>
            <span className="text-[13px] font-semibold text-ac">보기 →</span>
          </button>
        )}
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:gap-5 xl:grid-cols-3">
          {plan.map((d, idx) => {
            const dt = new Date(d.date + "T00:00:00");
            const items = d.pick ? outfitItems(d.pick) : [];
            const ids = items.map((i) => i.id);
            const isToday = d.date === today;
            const weekend = dt.getDay() === 0 || dt.getDay() === 6;
            const title = `${dt.getMonth() + 1}/${dt.getDate()} ${TPO_LABEL[d.tpo]} 코디`;
            const sky = days[idx]?.sky ?? "";
            return (
              <li key={d.date}>
                <Card className={`flex h-full flex-col ${isToday ? "ring-2 ring-ac" : ""}`}>
                  <div className="mb-3 flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] text-mute">
                        {isToday ? "오늘" : idx === 1 ? "내일" : `${dt.getMonth() + 1}월 ${dt.getDate()}일`}
                      </p>
                      <p className={`text-[20px] font-bold leading-tight ${weekend ? "text-ac" : ""}`}>{DOW[dt.getDay()]}요일</p>
                    </div>
                    <div className="flex items-center gap-2 text-right">
                      <div>
                        <p className="text-[15px] font-semibold tabular-nums">
                          {d.weather.tMin}° / {d.weather.tMax}°
                        </p>
                        <p className="text-[12px] text-mute">
                          {sky}
                          {d.weather.rainProb >= 30 && ` · 비 ${d.weather.rainProb}%`}
                        </p>
                      </div>
                      <WeatherArt sky={sky} className="size-10 shrink-0" />
                    </div>
                  </div>

                  {calNote[d.date] && (
                    <p className="mb-2 flex min-h-9 items-center gap-2 rounded-xl bg-panel px-3 text-[13px]">
                      <span aria-hidden className="text-mute">▤</span>
                      <span className="min-w-0 flex-1 truncate">{calNote[d.date]}</span>
                    </p>
                  )}
                  {eventOn.has(d.date) && (
                    <Link href="/care/routine" className="mb-2 flex min-h-9 items-center gap-2 rounded-xl bg-acbg px-3 text-[13px] font-semibold">
                      <span aria-hidden>{EVENT_INFO[eventOn.get(d.date)!.kind].icon}</span>
                      <span className="min-w-0 flex-1 truncate">{eventName(eventOn.get(d.date)!)}</span>
                    </Link>
                  )}
                  {sessions.has(mondayIndex(dt.getDay())) && (
                    <Link href="/care/workout" className="mb-2 flex min-h-9 items-center gap-2 rounded-xl bg-acbg px-3 text-[13px]">
                      <span aria-hidden>🏋️</span>
                      <span className="min-w-0 flex-1 truncate">
                        운동하는 날 · {sessions.get(mondayIndex(dt.getDay()))}
                        {d.tpo !== "workout" && <span className="text-mute"> — 운동복·신발 챙기기</span>}
                      </span>
                    </Link>
                  )}
                  {editing === d.date ? (
                    <div className="mb-3 flex flex-wrap gap-1.5">
                      {TPOS.map((t) => (
                        <button
                          key={t}
                          onClick={() => {
                            setTpoOverride((o) => ({ ...o, [d.date]: t }));
                            setEditing(null);
                          }}
                          aria-pressed={d.tpo === t}
                          className={`min-h-9 rounded-full px-3 text-[13px] ${d.tpo === t ? "bg-ink text-bg" : "bg-panel"}`}
                        >
                          {TPO_LABEL[t]}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <button onClick={() => setEditing(d.date)} className="mb-3 inline-flex min-h-9 w-fit items-center gap-1.5 rounded-full bg-panel px-3 text-[13px] font-medium">
                      {TPO_LABEL[d.tpo]}
                      <span className="text-mute">바꾸기</span>
                    </button>
                  )}

                  {d.pick ? (
                    <>
                      <OutfitBoard pieces={items.map(itemToPiece)} />
                      <p className="mt-2.5 text-[13px] text-mute">{items.map((i) => i.name).join(" · ")}</p>
                      {d.pick.reasons[0] && <p className="mt-1 text-[13px]">{d.pick.reasons[0]}</p>}
                      <div className="mt-auto flex gap-2 pt-3">
                        {isToday ? (
                          <Button className="flex-1" variant={log[today]?.itemIds.join() === ids.join() ? "accent" : "primary"} onClick={() => wearToday(ids, title)}>
                            {log[today]?.itemIds.join() === ids.join() ? "오늘 입은 옷" : "이거 입을게"}
                          </Button>
                        ) : (
                          <Button variant="ghost" className="flex-1" onClick={() => setSkip((s) => ({ ...s, [d.date]: (s[d.date] ?? 0) + 1 }))}>
                            다른 코디
                          </Button>
                        )}
                        {isToday && (
                          <Button variant="ghost" onClick={() => setSkip((s) => ({ ...s, [d.date]: (s[d.date] ?? 0) + 1 }))}>
                            다른 코디
                          </Button>
                        )}
                        <Button variant="ghost" onClick={() => save(ids, title)}>
                          저장
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-line px-4 py-10 text-center">
                      <p className="text-[14px] font-semibold">이 날씨·자리에 맞는 조합이 없어요</p>
                      {fixes.get(d.date) ? (
                        <div className="mt-3 w-32 text-left">
                          <p className="mb-1.5 text-center text-[12px] text-mute">이게 하나 있으면 돼요</p>
                          <ProductCard p={fixes.get(d.date)!} onOpen={() => setProduct(fixes.get(d.date)!)} />
                        </div>
                      ) : (
                        <Link href="/shop" className="mt-2 text-[13px] font-semibold text-ac">
                          빈칸 채우기 →
                        </Link>
                      )}
                    </div>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
        </>
      )}
      <Sheet wide open={product !== null} onClose={() => setProduct(null)} title="상품 정보">
        {product && <ProductDetail key={product.id} p={product} mock onAdded={() => setProduct(null)} onOpenOther={setProduct} />}
      </Sheet>
      <Sheet open={calOpen} onClose={() => setCalOpen(false)} title="일정 가져오기">
        <CalendarImport
          onApply={(g, add) => {
            const prevT = tpoOverride;
            const prevN = calNote;
            const prevE = events;
            setTpoOverride((t) => ({ ...t, ...Object.fromEntries(g.map((x) => [x.entry.date, x.tpo])) }));
            setCalNote((n) => ({ ...n, ...Object.fromEntries(g.map((x) => [x.entry.date, x.entry.time ? `${x.entry.title} ${x.entry.time}` : x.entry.title])) }));
            if (add) setEvents((e) => [...e, ...eventsFrom(g, e)]);
            setCalOpen(false);
            toast(`${g.length}일 일정을 반영했어요`, {
              label: "되돌리기",
              run: () => {
                setTpoOverride(prevT);
                setCalNote(prevN);
                setEvents(prevE);
              },
            });
          }}
        />
      </Sheet>
    </Page>
  );
}
