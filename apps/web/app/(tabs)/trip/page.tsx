"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { TPO_LABEL, outfitItems, planTrip, type Tpo } from "@mycodi/engine";
import { ItemThumb } from "@/components/ItemThumb";
import { OutfitBoard, itemToPiece } from "@/components/OutfitBoard";
import { Card, Empty, Page, Seg, inputCls } from "@/components/ui";
import { useCloset, usePrefs, useProfile, useSkinProducts } from "@/lib/data";
import { addDays, todayStr, useStored } from "@/lib/store";
import { loadForecastOnce, type Forecast } from "@/lib/weather";

const CLIMATES = [
  { v: "hot", label: "더움", tMin: 24, tMax: 31 },
  { v: "warm", label: "따뜻", tMin: 17, tMax: 25 },
  { v: "mild", label: "선선", tMin: 10, tMax: 18 },
  { v: "cool", label: "쌀쌀", tMin: 3, tMax: 11 },
  { v: "cold", label: "추움", tMin: -6, tMax: 3 },
] as const;
type Climate = (typeof CLIMATES)[number]["v"] | "forecast";
const TPO_CYCLE: Tpo[] = ["casual", "work", "date", "formal", "workout"];
const DOW = "일월화수목금토";
const CAT = {
  outer: "아우터",
  top: "상의",
  bottom: "하의",
  shoes: "신발",
} as Record<string, string>;

interface TripState {
  start: string;
  days: number;
  climate: Climate;
  rain: boolean;
  tpos: Tpo[];
  checked: string[];
}

export default function TripPage() {
  const today = todayStr();
  const [closet, , ready] = useCloset();
  const [profile] = useProfile();
  const [products] = useSkinProducts();
  const prefs = usePrefs();
  const [st, setSt] = useStored<TripState>("trip", {
    start: addDays(today, 2),
    days: 3,
    climate: "forecast",
    rain: false,
    tpos: [],
    checked: [],
  });
  const set = (p: Partial<TripState>) => setSt((s) => ({ ...s, ...p }));

  const [fc, setFc] = useState<Forecast | null>(null);
  useEffect(() => {
    loadForecastOnce()
      .then(setFc)
      .catch(() => undefined);
  }, []);
  // 여행 날짜가 모두 예보 안에 있으면 예보를 쓸 수 있다
  const fcDays = useMemo(() => {
    if (!fc) return null;
    const list = Array.from(
      { length: st.days },
      (_, i) => fc.days.find((d) => d.date === addDays(st.start, i))?.weather,
    );
    return list.every(Boolean)
      ? (list as NonNullable<(typeof list)[number]>[])
      : null;
  }, [fc, st.start, st.days]);
  const useFc = st.climate === "forecast" && !!fcDays;
  const cl = CLIMATES.find((c) => c.v === st.climate) ?? CLIMATES[2];
  const tpos = Array.from(
    { length: st.days },
    (_, i) => st.tpos[i] ?? "casual",
  );
  const plan = useMemo(
    () =>
      ready
        ? planTrip(
            closet,
            {
              start: st.start,
              days: st.days,
              weather: {
                tMin: cl.tMin,
                tMax: cl.tMax,
                rainProb: st.rain ? 60 : 10,
              },
              weathers: useFc ? fcDays! : undefined,
              prefs,
              tpos,
            },
            profile,
          )
        : null,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      ready,
      closet,
      st.start,
      st.days,
      cl,
      st.rain,
      tpos.join(),
      profile,
      useFc,
      fcDays,
    ],
  );

  const grooming = useMemo(() => {
    const names = products.filter((p) => p.am || p.pm).map((p) => p.name);
    return [...names, "칫솔·치약", "면도기", "헤어 왁스·빗"];
  }, [products]);

  const toggleCheck = (k: string) =>
    set({
      checked: st.checked.includes(k)
        ? st.checked.filter((x) => x !== k)
        : [...st.checked, k],
    });
  const allKeys = plan
    ? [
        ...plan.items.filter((x) => !x.wearOut).map((x) => x.item.id),
        ...plan.extras,
        ...grooming,
      ]
    : [];
  const doneCount = allKeys.filter((k) => st.checked.includes(k)).length;

  return (
    <Page
      title="여행 짐 싸기"
      sub={
        <p className="text-[14px] text-mute">
          며칠·날씨·일정만 넣으면 옷장에서 적게 챙겨도 매일 다르게 입을 수 있게
          짜 드려요.
        </p>
      }
      right={
        <Link
          href="/plan"
          className="flex min-h-11 items-center rounded-full bg-panel px-3.5 text-sm"
        >
          이번 주 코디
        </Link>
      }
    >
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-start lg:gap-6">
        <div className="space-y-3 lg:sticky lg:top-6 lg:space-y-5">
          <Card>
            <h2 className="mb-3 text-[17px] font-bold">여행 정보</h2>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1.5 block text-[13px] text-mute">출발</span>
                <input
                  type="date"
                  value={st.start}
                  min={today}
                  onChange={(e) =>
                    e.target.value && set({ start: e.target.value })
                  }
                  className={inputCls}
                />
              </label>
              <div>
                <span className="mb-1.5 block text-[13px] text-mute">기간</span>
                <div className="flex h-11 items-center gap-1 rounded-xl border border-line px-1">
                  <button
                    onClick={() => set({ days: Math.max(1, st.days - 1) })}
                    className="grid size-9 place-items-center rounded-lg text-[20px] hover:bg-panel"
                    aria-label="하루 줄이기"
                  >
                    −
                  </button>
                  <span className="flex-1 text-center text-[15px] font-semibold tabular-nums">
                    {st.days - 1 > 0 ? `${st.days - 1}박 ${st.days}일` : "당일"}
                  </span>
                  <button
                    onClick={() => set({ days: Math.min(10, st.days + 1) })}
                    className="grid size-9 place-items-center rounded-lg text-[20px] hover:bg-panel"
                    aria-label="하루 늘리기"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
            <p className="mb-1.5 mt-4 text-[13px] text-mute">여행지 날씨</p>
            <Seg
              value={
                useFc
                  ? "forecast"
                  : st.climate === "forecast"
                    ? "mild"
                    : st.climate
              }
              options={[
                ...(fcDays
                  ? [{ v: "forecast" as Climate, label: "예보" }]
                  : []),
                ...CLIMATES.map((c) => ({ v: c.v as Climate, label: c.label })),
              ]}
              onChange={(climate) => set({ climate })}
            />
            {useFc ? (
              <p className="mt-2 text-[12px] text-mute tabular-nums">
                {fc?.place} 예보 · {Math.min(...fcDays!.map((w) => w.tMin))}° ~{" "}
                {Math.max(...fcDays!.map((w) => w.tMax))}°
                {Math.max(...fcDays!.map((w) => w.rainProb)) >= 40 &&
                  ` · 비 ${Math.max(...fcDays!.map((w) => w.rainProb))}%`}
              </p>
            ) : (
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="text-[12px] text-mute tabular-nums">
                  {cl.tMin}° ~ {cl.tMax}°
                  {fcDays ? "" : " · 예보는 7일 안 여행만"}
                </span>
                <button
                  onClick={() => set({ rain: !st.rain })}
                  aria-pressed={st.rain}
                  className={`min-h-9 rounded-full px-3 text-[13px] ${st.rain ? "bg-ink text-bg" : "bg-panel"}`}
                >
                  비 소식 있음
                </button>
              </div>
            )}
            <p className="mb-1.5 mt-4 text-[13px] text-mute">
              날마다 일정 (눌러서 바꾸기)
            </p>
            <ul className="flex flex-wrap gap-1.5">
              {tpos.map((t, i) => {
                const d = new Date(addDays(st.start, i) + "T00:00:00");
                return (
                  <li key={i}>
                    <button
                      onClick={() => {
                        const next = [...tpos];
                        next[i] =
                          TPO_CYCLE[
                            (TPO_CYCLE.indexOf(t) + 1) % TPO_CYCLE.length
                          ]!;
                        set({ tpos: next });
                      }}
                      className={`flex min-h-11 flex-col items-start justify-center rounded-xl px-3 text-left ${t === "casual" ? "bg-panel" : "bg-acbg text-ac"}`}
                    >
                      <span className="text-[11px] leading-tight opacity-70">
                        {d.getMonth() + 1}/{d.getDate()} {DOW[d.getDay()]}
                      </span>
                      <span className="text-[14px] font-semibold leading-tight">
                        {TPO_LABEL[t]}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>

          {plan && plan.items.length > 0 && (
            <Card>
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-[13px] text-mute">가방에 넣을 옷</p>
                  <p className="text-[32px] font-semibold leading-none tabular-nums">
                    {plan.bagCount}
                    <span className="ml-1 text-[15px] font-normal text-mute">
                      벌
                    </span>
                  </p>
                </div>
                <p className="text-right text-[13px] text-mute">
                  {st.days}일 코디 {plan.days.filter((d) => d.pick).length}벌을
                  <br />옷 {plan.items.length}개로
                </p>
              </div>
              <div
                className="mt-3 h-2 overflow-hidden rounded-full bg-panel"
                role="progressbar"
                aria-valuenow={doneCount}
                aria-valuemin={0}
                aria-valuemax={allKeys.length}
                aria-label={`챙긴 것 ${doneCount}/${allKeys.length}`}
              >
                <div
                  className="h-full rounded-full bg-ac transition-[width]"
                  style={{
                    width: `${allKeys.length ? (doneCount / allKeys.length) * 100 : 0}%`,
                  }}
                />
              </div>
              <p className="mt-1.5 text-[12px] text-mute tabular-nums">
                챙긴 것 {doneCount}/{allKeys.length}
              </p>
            </Card>
          )}
        </div>

        <div className="space-y-3 lg:space-y-5">
          {!plan ? (
            <div className="h-64 animate-pulse rounded-[24px] bg-panel" />
          ) : !plan.items.length ? (
            <Empty
              title="이 날씨에 맞는 조합이 없어요"
              body="날씨를 바꾸거나 옷장에 옷을 더 넣어 보세요."
            />
          ) : (
            <>
              <Card>
                <h2 className="mb-1 text-[17px] font-bold">챙길 옷</h2>
                <p className="mb-3 text-[13px] text-mute">
                  첫날 입고 출발하는 옷은 가방에서 빼도 돼요
                </p>
                <ul className="divide-y divide-line">
                  {plan.items.map(({ item, uses, wearOut }) => {
                    const on = wearOut || st.checked.includes(item.id);
                    return (
                      <li key={item.id}>
                        <button
                          disabled={wearOut}
                          onClick={() => toggleCheck(item.id)}
                          className="flex min-h-14 w-full items-center gap-3 py-2 text-left"
                          aria-pressed={on}
                        >
                          <span
                            className={`grid size-6 shrink-0 place-items-center rounded-full border-2 text-[12px] font-bold ${on ? "border-ac bg-ac text-onac" : "border-mute/40"}`}
                            aria-hidden
                          >
                            {on && "✓"}
                          </span>
                          <ItemThumb
                            item={item}
                            className="h-12 w-10 shrink-0 rounded-lg"
                          />
                          <span className="min-w-0 flex-1">
                            <span
                              className={`block truncate text-[15px] ${on && !wearOut ? "text-mute line-through" : ""}`}
                            >
                              {item.name}
                            </span>
                            <span className="text-[12px] text-mute">
                              {CAT[item.category]} · {uses}일 입음
                            </span>
                          </span>
                          {wearOut && (
                            <span className="shrink-0 rounded-full bg-acbg px-2 py-0.5 text-[11px] font-semibold text-ac">
                              입고 출발
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </Card>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:gap-5">
                {[
                  { title: "그 밖에", list: plan.extras },
                  { title: "세면·그루밍", list: grooming },
                ].map((g) => (
                  <Card key={g.title}>
                    <h2 className="mb-2 text-[17px] font-bold">{g.title}</h2>
                    <ul>
                      {g.list.map((k) => {
                        const on = st.checked.includes(k);
                        return (
                          <li key={k}>
                            <button
                              onClick={() => toggleCheck(k)}
                              aria-pressed={on}
                              className="flex min-h-11 w-full items-center gap-3 text-left"
                            >
                              <span
                                className={`grid size-5 shrink-0 place-items-center rounded-md border-2 text-[11px] font-bold ${on ? "border-ac bg-ac text-onac" : "border-mute/40"}`}
                                aria-hidden
                              >
                                {on && "✓"}
                              </span>
                              <span
                                className={`text-[14px] ${on ? "text-mute line-through" : ""}`}
                              >
                                {k}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </Card>
                ))}
              </div>

              <Card>
                <h2 className="mb-3 text-[17px] font-bold">날마다 코디</h2>
                <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
                  {plan.days.map((d, i) => {
                    const dt = new Date(d.date + "T00:00:00");
                    return (
                      <li key={d.date} className="min-w-0">
                        <p className="mb-1.5 text-[13px]">
                          <b>{i + 1}일차</b>
                          <span className="text-mute">
                            {" "}
                            · {dt.getMonth() + 1}/{dt.getDate()}{" "}
                            {TPO_LABEL[d.tpo]}
                          </span>
                        </p>
                        {d.pick ? (
                          <>
                            <OutfitBoard
                              pieces={outfitItems(d.pick).map(itemToPiece)}
                            />
                            <p className="mt-1.5 line-clamp-2 text-[12px] text-mute">
                              {outfitItems(d.pick)
                                .map((x) => x.name)
                                .join(" · ")}
                            </p>
                          </>
                        ) : (
                          <p className="rounded-xl border border-dashed border-line p-4 text-center text-[12px] text-mute">
                            맞는 조합 없음
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </Card>
            </>
          )}
        </div>
      </div>
    </Page>
  );
}
