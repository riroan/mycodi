"use client";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { COLORS, spendStats, type Item } from "@mycodi/engine";
import { Garment } from "@/components/Garment";
import { ItemThumb } from "@/components/ItemThumb";
import { OutfitBoard, itemToPiece } from "@/components/OutfitBoard";
import { RateOutfit } from "@/components/RateOutfit";
import { OotdPanel } from "@/components/Ootd";
import { ShareOutfitButton } from "@/components/ShareOutfit";
import { useToast } from "@/components/Toast";
import {
  Button,
  Card,
  Empty,
  Page,
  SectionTitle,
  Sheet,
} from "@/components/ui";
import { useCloset, useOotd, useOutfits, useWear, type WearEntry } from "@/lib/data";
import { addDays, todayStr } from "@/lib/store";

const DOW = ["월", "화", "수", "목", "금", "토", "일"];

function monthGrid(year: number, month: number) {
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7; // 월요일 시작
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= days; d++)
    cells.push(todayStr(new Date(year, month, d)));
  while (cells.length % 7) cells.push(null);
  return cells;
}

function heroOf(items: Item[]): Item | undefined {
  return (
    items.find((i) => i.category === "outer") ??
    items.find((i) => i.category === "top") ??
    items[0]
  );
}

export default function HistoryPage() {
  const today = todayStr();
  const [closet] = useCloset();
  const [outfits] = useOutfits();
  const { log, wear } = useWear();
  const toast = useToast();
  const now = new Date();
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [sel, setSel] = useState(today);
  const [ootd] = useOotd();
  const boardRef = useRef<HTMLDivElement>(null);
  const [picking, setPicking] = useState(false);

  const byId = useMemo(() => new Map(closet.map((i) => [i.id, i])), [closet]);
  const itemsOf = (e?: WearEntry) =>
    (e?.itemIds ?? []).map((id) => byId.get(id)).filter((i): i is Item => !!i);

  const cells = monthGrid(ym.y, ym.m);
  const monthKey = `${ym.y}-${String(ym.m + 1).padStart(2, "0")}`;
  const monthDays = Object.keys(log).filter((d) => d.startsWith(monthKey));

  // 통계: 최근 30일
  const spend = useMemo(() => spendStats(closet), [closet]);
  const stats = useMemo(() => {
    const since = addDays(today, -29);
    const recent = Object.entries(log).filter(
      ([d]) => d >= since && d <= today,
    );
    const count = new Map<string, number>();
    const colors = new Map<string, number>();
    for (const [, e] of recent)
      for (const id of e.itemIds) {
        count.set(id, (count.get(id) ?? 0) + 1);
        const it = byId.get(id);
        const c = it?.colors[0];
        if (c) colors.set(c, (colors.get(c) ?? 0) + 1);
      }
    const top = [...count.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, n]) => ({ item: byId.get(id), n }))
      .filter((x): x is { item: Item; n: number } => !!x.item);
    const idle = closet
      .filter((i) => !i.tags?.includes("sport"))
      .filter(
        (i) =>
          !count.has(i.id) &&
          !i.wornDates.some((d) => d >= since && d <= today),
      );
    const colorList = [...colors.entries()].sort((a, b) => b[1] - a[1]);
    const colorTotal = colorList.reduce((s, [, n]) => s + n, 0);
    // 연속 기록
    let streak = 0;
    // 오늘 아직 안 남겼으면 어제부터 센다 (하루가 끝나기 전에 끊긴 것처럼 보이지 않게)
    for (let d = log[today] ? today : addDays(today, -1); log[d]; d = addDays(d, -1)) streak++;
    return { days: recent.length, top, idle, colorList, colorTotal, streak };
  }, [log, byId, closet, today]);

  const selEntry = log[sel];
  const selItems = itemsOf(selEntry);
  const isFuture = sel > today;

  function move(delta: number) {
    const d = new Date(ym.y, ym.m + delta, 1);
    setYm({ y: d.getFullYear(), m: d.getMonth() });
  }

  function record(entry: WearEntry | null) {
    const prev = log[sel];
    wear(sel, entry);
    setPicking(false);
    toast(entry ? "착용 기록을 남겼어요" : "기록을 지웠어요", {
      label: "되돌리기",
      run: () => wear(sel, prev ?? null),
    });
  }

  const selLabel = (() => {
    const d = new Date(sel + "T00:00:00");
    return `${d.getMonth() + 1}월 ${d.getDate()}일 ${"일월화수목금토"[d.getDay()]}요일`;
  })();

  return (
    <Page
      title="착용 기록"
      right={
        <Link href="/report" className="flex min-h-11 items-center rounded-full bg-panel px-3.5 text-sm">
          주간 리포트
        </Link>
      }
      sub={
        <p className="text-[14px] text-mute">
          입은 옷을 남기면 자주 입는 옷과 잠자는 옷이 보여요.
        </p>
      }
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-start lg:gap-6">
        {/* 달력 */}
        <Card className="p-3 lg:p-5">
          <div className="mb-3 flex items-center justify-between px-1">
            <button
              className="grid size-10 place-items-center rounded-full text-xl hover:bg-panel"
              onClick={() => move(-1)}
              aria-label="이전 달"
            >
              ‹
            </button>
            <div className="text-center">
              <p className="text-[17px] font-bold tabular-nums">
                {ym.y}년 {ym.m + 1}월
              </p>
              <p className="text-[12px] text-mute">{monthDays.length}일 기록</p>
            </div>
            <button
              className="grid size-10 place-items-center rounded-full text-xl hover:bg-panel"
              onClick={() => move(1)}
              aria-label="다음 달"
            >
              ›
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-mute">
            {DOW.map((d, i) => (
              <span key={d} className={i === 6 ? "text-red-500/80" : ""}>
                {d}
              </span>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {cells.map((d, i) => {
              if (!d) return <span key={i} />;
              const e = log[d];
              const hero = heroOf(itemsOf(e));
              const on = d === sel;
              return (
                <button
                  key={d}
                  onClick={() => setSel(d)}
                  className={`relative aspect-[4/5] overflow-hidden lg:aspect-square rounded-xl text-left transition ${on ? "ring-2 ring-ink" : ""} ${e ? "bg-panel" : "hover:bg-panel/60"} ${d > today ? "text-mute" : ""}`}
                  aria-pressed={on}
                >
                  <span
                    className={`absolute left-1.5 top-1 z-10 text-[11px] font-semibold tabular-nums ${ootd[d] && d !== today ? "rounded-full bg-black/45 px-1.5 text-white" : ""} ${d === today ? "rounded-full bg-ac px-1.5 text-onac" : ""}`}
                  >
                    {Number(d.slice(8))}
                  </span>
                  <span className="sr-only">{`${Number(d.slice(5, 7))}월 ${Number(d.slice(8))}일${e ? " 기록 있음" : ""}${ootd[d] ? " 사진 있음" : ""}`}</span>
                  {ootd[d] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={ootd[d]} alt="" className="absolute inset-0 h-full w-full object-cover" />
                  ) : hero &&
                    (hero.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={hero.image}
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    ) : (
                      <Garment
                        category={hero.category}
                        sub={hero.sub}
                        colors={hero.colors}
                        className="absolute inset-x-0 bottom-0 h-[78%] w-full p-[10%]"
                      />
                    ))}
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex justify-end px-1">
            <button
              className="min-h-9 text-[13px] text-mute underline-offset-2 hover:underline"
              onClick={() => (
                setYm({ y: now.getFullYear(), m: now.getMonth() }),
                setSel(today)
              )}
            >
              오늘로
            </button>
          </div>
        </Card>

        {/* 선택한 날 */}
        <div className="lg:sticky lg:top-8">
          <Card>
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-[19px] font-bold">{selLabel}</h2>
              {selEntry?.temp !== undefined && (
                <span className="text-[13px] text-mute">
                  기준 {Math.round(selEntry.temp)}°
                </span>
              )}
            </div>
            {selItems.length ? (
              <>
                <div ref={boardRef}>
                  <OutfitBoard
                    pieces={selItems.map(itemToPiece)}
                    className="aspect-[5/4]"
                  />
                </div>
                {selEntry?.title && (
                  <p className="mt-3 font-semibold">{selEntry.title}</p>
                )}
                <p className="mt-1 text-[13px] text-mute">
                  {selItems.map((i) => i.name).join(" · ")}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <RateOutfit date={sel} />
                  <ShareOutfitButton boardRef={boardRef} title={selEntry?.title || selLabel} sub={`${selLabel} · ${selItems.map((i) => i.name).join(" · ")}`} />
                </div>
                <OotdPanel date={sel} className="mt-3" />
                <div className="mt-3 flex gap-2">
                  <Button
                    variant="ghost"
                    className="flex-1"
                    onClick={() => setPicking(true)}
                  >
                    바꾸기
                  </Button>
                  <Button
                    variant="ghost"
                    className="flex-1"
                    onClick={() => record(null)}
                  >
                    기록 지우기
                  </Button>
                </div>
              </>
            ) : isFuture ? (
              <p className="py-8 text-center text-[14px] text-mute">
                아직 오지 않은 날이에요.
              </p>
            ) : (
              <div className="py-6 text-center">
                <p className="text-[15px] font-semibold">기록이 없어요</p>
                <p className="mt-1 text-[13px] text-mute">
                  저장한 코디에서 골라 기록할 수 있어요.
                </p>
                <Button className="mt-4" onClick={() => setPicking(true)}>
                  코디로 기록하기
                </Button>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* 통계 */}
      <SectionTitle
        right={<span className="text-[13px] text-mute">최근 30일</span>}
      >
        한눈에 보기
      </SectionTitle>
      <div className="grid grid-cols-3 gap-2 lg:gap-4">
        {[
          { n: stats.days, label: "기록한 날" },
          { n: stats.streak, label: "연속 기록" },
          { n: stats.idle.length, label: "안 입은 옷" },
        ].map((s) => (
          <Card key={s.label} className="text-center">
            <p className="text-[28px] font-bold tabular-nums leading-none lg:text-[34px]">
              {s.n}
            </p>
            <p className="mt-1.5 text-[12px] text-mute lg:text-[13px]">
              {s.label}
            </p>
          </Card>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
        <Card>
          <h3 className="mb-3 font-bold">자주 입은 옷</h3>
          {stats.top.length ? (
            <ul className="space-y-2.5">
              {stats.top.map(({ item, n }, i) => (
                <li key={item.id} className="flex items-center gap-3">
                  <span className="w-4 text-center text-[13px] font-bold text-mute">
                    {i + 1}
                  </span>
                  <ItemThumb item={item} className="size-12 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-medium">
                      {item.name}
                    </p>
                    <div className="mt-1 h-1.5 rounded-full bg-panel">
                      <div
                        className="h-full rounded-full bg-ink"
                        style={{
                          width: `${(n / (stats.top[0]?.n ?? 1)) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                  <span className="text-[13px] tabular-nums text-mute">
                    {n}회
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[14px] text-mute">기록이 쌓이면 보여드릴게요.</p>
          )}
        </Card>

        <Card>
          <h3 className="mb-3 font-bold">자주 입은 색</h3>
          {stats.colorTotal ? (
            <>
              <div className="flex h-4 overflow-hidden rounded-full">
                {stats.colorList.map(([c, n]) => (
                  <span
                    key={c}
                    style={{
                      width: `${(n / stats.colorTotal) * 100}%`,
                      background: COLORS[c as keyof typeof COLORS].hex,
                    }}
                    title={COLORS[c as keyof typeof COLORS].label}
                  />
                ))}
              </div>
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px]">
                {stats.colorList.map(([c, n]) => (
                  <li key={c} className="flex items-center gap-1.5">
                    <span
                      className="size-3 rounded-full border border-line"
                      style={{
                        background: COLORS[c as keyof typeof COLORS].hex,
                      }}
                    />
                    {COLORS[c as keyof typeof COLORS].label}
                    <span className="text-mute tabular-nums">
                      {Math.round((n / stats.colorTotal) * 100)}%
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-[14px] text-mute">기록이 쌓이면 보여드릴게요.</p>
          )}
        </Card>
      </div>

      <SectionTitle>옷값 결산</SectionTitle>
      {spend ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
          <Card>
            <dl className="grid grid-cols-2 gap-3">
              <div>
                <dt className="text-[12px] text-mute">가격 넣은 옷 {spend.count}벌</dt>
                <dd className="text-[22px] font-bold tabular-nums">{spend.total.toLocaleString()}원</dd>
              </div>
              <div>
                <dt className="text-[12px] text-mute">평균 회당 가격</dt>
                <dd className="text-[22px] font-bold tabular-nums">{spend.avgPerWear ? `${spend.avgPerWear.toLocaleString()}원` : "—"}</dd>
              </div>
            </dl>
            {spend.best && (
              <div className="mt-4 flex items-center gap-3 rounded-2xl bg-acbg p-3">
                <ItemThumb item={spend.best.item} className="size-12 shrink-0" />
                <p className="min-w-0 text-[14px]">
                  <span className="block text-[12px] text-mute">본전 뽑은 옷</span>
                  <b className="truncate">{spend.best.item.name}</b> · 한 번에 <b className="tabular-nums text-ac">{spend.best.perWear.toLocaleString()}원</b>
                </p>
              </div>
            )}
          </Card>
          <Card>
            <h3 className="mb-1 font-bold">사 놓고 안 입은 옷</h3>
            {spend.unworn.length ? (
              <ul className="divide-y divide-line">
                {spend.unworn.slice(0, 4).map((i) => (
                  <li key={i.id} className="flex items-center gap-3 py-2">
                    <ItemThumb item={i} className="size-10 shrink-0" />
                    <span className="min-w-0 flex-1 truncate text-[14px]">{i.name}</span>
                    <span className="text-[13px] text-mute tabular-nums">{i.source!.price!.toLocaleString()}원</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[14px] text-mute">산 옷을 모두 한 번 이상 입었어요.</p>
            )}
          </Card>
        </div>
      ) : (
        <Card>
          <p className="text-[14px] text-mute">옷 정보에서 산 가격을 넣거나 쇼핑 탭에서 &lsquo;샀어요&rsquo;로 넣으면, 회당 가격과 본전 뽑은 옷을 보여 드려요.</p>
        </Card>
      )}

      <SectionTitle
        right={
          <Link href="/closet" className="text-[13px] text-mute">
            옷장
          </Link>
        }
      >
        잠자는 옷
      </SectionTitle>
      {stats.idle.length ? (
        <>
          <p className="-mt-1 mb-3 text-[13px] text-mute">
            30일 동안 안 입었어요. 오늘 코디에 섞어 보거나 정리할 때예요.
          </p>
          <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-8">
            {stats.idle.map((i) => (
              <li key={i.id}>
                <ItemThumb item={i} className="aspect-square" />
                <p className="mt-1 truncate text-[12px]">{i.name}</p>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <Empty title="모든 옷을 골고루 입고 있어요" />
      )}

      <Sheet
        open={picking}
        onClose={() => setPicking(false)}
        title={`${selLabel} 기록`}
      >
        {outfits.length ? (
          <ul className="grid grid-cols-2 gap-3">
            {outfits.map((o) => {
              const items = o.itemIds
                .map((id) => byId.get(id))
                .filter((i): i is Item => !!i);
              if (!items.length) return null;
              return (
                <li key={o.id}>
                  <button
                    className="lift w-full text-left"
                    onClick={() =>
                      record({
                        itemIds: items.map((i) => i.id),
                        title: o.title,
                      })
                    }
                  >
                    <OutfitBoard
                      pieces={items.map(itemToPiece)}
                      className="aspect-square"
                    />
                    <p className="mt-1.5 truncate text-[14px] font-medium">
                      {o.title}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <Empty
            title="저장한 코디가 없어요"
            body="코디 탭에서 먼저 만들어 주세요."
          />
        )}
      </Sheet>
    </Page>
  );
}
