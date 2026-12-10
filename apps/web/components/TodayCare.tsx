"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { hairDay, type Weather, EVENT_INFO, bedtimeFor, eventName, upcomingEvents, fuelTargets, latestWeight, proteinOf, cycleList, cycleText, fmtMin, mondayIndex, prepSchedule, productSupply, restocked, orderAlerts, weeklyPlan } from "@mycodi/engine";
import { useBodyLog, useCloset, useCycles, useEvents, useFuelLog, usePriceLog, useWishProducts, useRestockWatch, useHairBooking, useHair, useOrders, useProfile, useMorningOn, useTodayAlertsOff, useMorningPrep, useSkinProducts, useSleepLog, useWorkoutLog, useWorkoutProfile } from "@/lib/data";
import { todayStr } from "@/lib/store";
import { loadForecastOnce } from "@/lib/weather";
import { insightFor, priceDrop } from "@/lib/price";

const addDay = (d: string) => new Date(Date.parse(d + "T00:00:00Z") + 86400000).toISOString().slice(0, 10);

const pill = "flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-line bg-card px-3.5 text-[13px] transition hover:bg-panel";

/** 오늘 화면 위쪽: 운동하는 날, 때가 된 관리, 수면 기록 같은 자기관리 알림 줄 */
export function TodayCare({ onWorkout }: { onWorkout?: () => void }) {
  const [wp] = useWorkoutProfile();
  const [wlog] = useWorkoutLog();
  const { log } = useCycles();
  const [sleep] = useSleepLog();
  const [products] = useSkinProducts();
  const [prep] = useMorningPrep();
  const [fuel] = useFuelLog();
  const [closet] = useCloset();
  // 바구니가 차면 빨래 돌릴 때
  const basketRaw = closet.filter((i) => i.inLaundry && !i.stored).length;
  const [body] = useBodyLog();
  const [me] = useProfile();
  const [morningOn] = useMorningOn();
  const today = todayStr();
  const [events] = useEvents();
  // 찜한 상품 중 최근 최저가이거나 찜한 뒤 내린 것
  const [wish] = useWishProducts();
  const [priceLog] = usePriceLog();
  const dropsRaw = useMemo(() => wish.filter((p) => priceDrop(insightFor(p, today, priceLog))).length, [wish, today, priceLog]);
  // 재입고 알림 건 사이즈가 다시 들어왔으면
  const [watch] = useRestockWatch();
  const backRaw = useMemo(() => restocked(watch, today), [watch, today]);
  const [orders] = useOrders();
  const parcelRaw = useMemo(() => orderAlerts(orders, today), [orders, today]);
  // 오늘·내일 미용실 예약
  const [booking] = useHairBooking();
  const cutRaw = booking && (booking.date === today || booking.date === addDay(today)) ? booking : null;
  // 일주일 안에 다가온 중요한 날 + 오늘 할 준비
  const evRaw = useMemo(() => upcomingEvents(events, today).find((p) => p.dLeft <= 7 && (p.now.length > 0 || p.dLeft <= 1)), [events, today]);
  // 저녁 8시 이후엔 내일 아침 준비 기준 취침 시각
  const wake = morningOn && new Date().getHours() >= 20 ? fmtMin(prepSchedule(prep).wake) : undefined;
  const bedRaw = wake ? bedtimeFor(wake).bed : undefined;
  const session = useMemo(() => weeklyPlan(wp).find((s) => s.weekday === mondayIndex(new Date().getDay())), [wp]);
  const dueRaw = useMemo(() => cycleList(log, today).filter((c) => c.state === "overdue" || c.state === "due").slice(0, 3), [log, today]);
  // 운동한 날 단백질이 모자라면
  const pTarget = fuelTargets(latestWeight(body, me.weight), wp.goal).protein;
  const pLeftRaw = wlog.done[today] ? pTarget - proteinOf(fuel[today]) : 0;
  const sleepMissingRaw = Object.keys(sleep).length > 0 && !sleep[today];
  const workoutTodoRaw = session && !wlog.done[today];
  const lowRaw = products
    .map((p) => ({ p, s: productSupply(p, today) }))
    .filter((x) => x.s && x.s.state !== "ok")
    .slice(0, 2);
  // 머리가 무너질 날씨면 아침에 미리
  const [hair] = useHair();
  const [wx, setWx] = useState<Weather | undefined>();
  useEffect(() => {
    loadForecastOnce()
      .then((f) => setWx(f.today))
      .catch(() => undefined);
  }, []);
  const hairRaw = wx && new Date().getHours() < 14 ? hairDay(wx, hair) : undefined;
  const [alertsOff] = useTodayAlertsOff();
  const on = (k: string) => !alertsOff.includes(k);
  const drops = on("price") ? dropsRaw : 0;
  const back = on("restock") ? backRaw : [];
  const parcel = on("order") ? parcelRaw : [];
  const cut = on("salon") ? cutRaw : null;
  const ev = on("event") ? evRaw : undefined;
  const bed = on("sleep") ? bedRaw : undefined;
  const due = on("cycles") ? dueRaw : [];
  const pLeft = on("protein") ? pLeftRaw : 0;
  const sleepMissing = on("sleep") ? sleepMissingRaw : false;
  const workoutTodo = on("workout") ? workoutTodoRaw : false;
  const low = on("skin") ? lowRaw : [];
  const basket = on("laundry") ? basketRaw : 0;
  const hd = on("hair") && hairRaw && hairRaw.score < 60 ? hairRaw : undefined;
  if (!hd && !ev && !cut && !parcel.length && !drops && !back.length && !workoutTodo && !due.length && !sleepMissing && !low.length && !bed && pLeft <= 0 && basket < 6) return null;

  return (
    <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0" role="group" aria-label="오늘 챙길 것">
      {ev && (
        <Link href="/care/routine" className={`${pill} border-ac/40`}>
          <span aria-hidden>{EVENT_INFO[ev.event.kind].icon}</span>
          <b className="font-semibold">
            {eventName(ev.event)} {ev.dLeft === 0 ? "오늘" : ev.dLeft === 1 ? "내일" : `D-${ev.dLeft}`}
          </b>
          {ev.now[0] && <span className="text-mute">{ev.now[0].label}</span>}
        </Link>
      )}
      {workoutTodo && (
        <button onClick={onWorkout} className={pill}>
          <span className="h-2 w-2 rounded-full bg-ac" aria-hidden />
          <span>
            <b className="font-semibold">{session!.title}</b> 운동하는 날 · 운동복 코디
          </span>
        </button>
      )}
      {pLeft > 0 && (
        <Link href="/care" className={pill}>
          <span className="h-2 w-2 rounded-full bg-ac" aria-hidden />
          <span>
            운동한 날 · 단백질 <b className="font-semibold tabular-nums">{pLeft}g</b> 더
          </span>
        </Link>
      )}
      {due.map((c) => (
        <Link key={c.def.key} href="/care/routine" className={pill}>
          <span className={`h-2 w-2 rounded-full ${c.state === "overdue" ? "bg-warn" : "bg-ac"}`} aria-hidden />
          <span>
            <b className="font-semibold">{c.def.label}</b> {cycleText(c)}
          </span>
        </Link>
      ))}
      {low.map(({ p, s }) => (
        <Link key={p.id} href="/care/skin" className={pill}>
          <span className={`h-2 w-2 rounded-full ${s!.state === "out" ? "bg-warn" : "bg-ac"}`} aria-hidden />
          <span>
            <b className="font-semibold">{p.name}</b> {s!.state === "out" ? "다 썼을 때예요" : `약 ${s!.left}일 남음`}
          </span>
        </Link>
      ))}
      {bed && (
        <Link href="/care/sleep" className={pill}>
          <span className="h-2 w-2 rounded-full bg-ac" aria-hidden />
          <span>
            <b className="font-semibold tabular-nums">{bed}</b> 취침 · 내일 {wake} 기상
          </span>
        </Link>
      )}
      {basket >= 6 && (
        <Link href="/closet?wash=1" className={pill}>
          <span className="h-2 w-2 rounded-full bg-mute" aria-hidden />
          빨래 돌릴 때 · 바구니 <b className="font-semibold tabular-nums">{basket}벌</b>
        </Link>
      )}
      {sleepMissing && (
        <Link href="/care/sleep" className={pill}>
          <span className="h-2 w-2 rounded-full bg-mute" aria-hidden />
          어젯밤 수면 기록
        </Link>
      )}
      {hd && (
        <Link href="/care/hair" className={pill}>
          <span aria-hidden>💨</span>
          머리 지수 <b className="font-semibold tabular-nums">{hd.score}</b>
          <span className="text-mute">{hd.culprits[0]}</span>
        </Link>
      )}
      {cut && (
        <Link href="/care/hair" className={`${pill} border-ac/40`}>
          <span aria-hidden>✂︎</span>
          <b className="font-semibold">
            {cut.date === today ? "오늘" : "내일"} {cut.time}
          </b>
          <span className="text-mute">{cut.salonName}</span>
        </Link>
      )}
      {parcel.length > 0 && (
        <Link href="/shop?orders=1" className={pill}>
          <span aria-hidden className="text-ac">▸</span>
          {parcel[0]!.text}
          {parcel.length > 1 && <span className="text-mute">외 {parcel.length - 1}건</span>}
        </Link>
      )}
      {back.length > 0 && (
        <Link href={`/shop?p=${encodeURIComponent(back[0]!.productId)}`} className={pill}>
          <span aria-hidden className="text-ac">●</span>
          {back[0]!.size} 재입고: {back[0]!.name}
          {back.length > 1 && <span className="text-mute">외 {back.length - 1}개</span>}
        </Link>
      )}
      {drops > 0 && (
        <Link href="/shop?tab=wish" className={pill}>
          <span aria-hidden className="text-sale">♥</span>
          찜한 상품 {drops}개 가격이 좋아요
        </Link>
      )}
    </div>
  );
}
