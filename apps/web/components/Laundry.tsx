"use client";
import { useEffect, useState } from "react";
import { WASH_GROUP, bestDryDays, dryingLabel, dryingScore, washLoads, type Item, type LaundryList } from "@mycodi/engine";
import { ItemThumb } from "@/components/ItemThumb";
import { Button } from "@/components/ui";
import { loadForecastOnce, type Forecast } from "@/lib/weather";

const DOW = "일월화수목금토";
const dayName = (d: string, today: string) => (d === today ? "오늘" : `${DOW[new Date(d + "T00:00:00").getDay()]}요일`);

/** 앞으로 며칠 빨래 말리기 좋은 날 */
function DryingHint() {
  const [fc, setFc] = useState<Forecast | null>(null);
  useEffect(() => {
    loadForecastOnce().then(setFc).catch(() => undefined);
  }, []);
  if (!fc) return null;
  const today = fc.days[0]?.date ?? "";
  // 오늘 말고 앞으로 4일 중 좋은 날, 날짜 순
  const best = bestDryDays(fc.days.slice(1, 5)).sort((a, b) => a.date.localeCompare(b.date));
  const now = dryingScore(fc.today);
  return (
    <div className="rounded-2xl border border-line px-3.5 py-3 text-[0.8125rem]">
      <p>
        오늘은 <b>{dryingLabel(now)}</b>
        {best.length > 0 && (
          <>
            {" "}
            · 잘 마르는 날 <b className="text-ac">{best.map((d) => dayName(d.date, today)).join(", ")}</b>
          </>
        )}
      </p>
      {best[0] && <p className="mt-0.5 text-[0.75rem] text-mute">{dayName(best[0].date, today)}: {best[0].why}{fc.mock ? " · 예시 날씨" : ""}</p>}
      {!best.length && now < 70 && <p className="mt-0.5 text-[0.75rem] text-mute">며칠 동안 잘 안 말라요.</p>}
    </div>
  );
}

/** 빨 때 된 옷을 바구니에 넣고, 바구니 옷을 '빨래 끝'으로 돌려놓는 시트 내용 */
export function LaundryPanel({ list, onBasket, onWashed }: { list: LaundryList; onBasket: (ids: string[]) => void; onWashed: (ids: string[]) => void }) {
  const [off, setOff] = useState<Set<string>>(new Set());
  const ids = list.due.map((d) => d.item.id).filter((id) => !off.has(id));
  const toggle = (id: string) =>
    setOff((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  return (
    <div className="space-y-6">
      <DryingHint />
      <section>
        <h3 className="font-bold">빨 때 된 옷</h3>
        {list.due.length === 0 ? (
          <p className="rounded-2xl bg-panel p-3 text-[0.8125rem] text-mute">지금은 없어요.</p>
        ) : (
          <>
            <ul className="space-y-1.5">
              {list.due.map(({ item, wears, limit }) => {
                const on = !off.has(item.id);
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => toggle(item.id)}
                      aria-pressed={on}
                      className={`flex w-full items-center gap-3 rounded-2xl border p-2 text-left ${on ? "border-ink" : "border-line opacity-60"}`}
                    >
                      <ItemThumb item={item} className="size-11 shrink-0" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[0.875rem] font-semibold">{item.name}</span>
                        <span className="block text-[0.75rem] text-mute tabular-nums">
                          빤 뒤 {wears}번 입음 · {limit === 1 ? "한 번 입으면 빨기" : `${limit}번마다 빨기`}
                        </span>
                      </span>
                      <span className={`grid size-6 shrink-0 place-items-center rounded-full text-[0.8125rem] ${on ? "bg-ink text-bg" : "border border-line"}`} aria-hidden>
                        {on ? "✓" : ""}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <Button className="mt-3 w-full" disabled={!ids.length} onClick={() => onBasket(ids)}>
              {ids.length}벌 바구니에 넣기
            </Button>
          </>
        )}
      </section>
      <section>
        <h3 className="font-bold">빨래 바구니</h3>
        {list.basket.length === 0 ? (
          <p className="rounded-2xl bg-panel p-3 text-[0.8125rem] text-mute">비어 있어요.</p>
        ) : (
          <>
            <ul className="space-y-3">
              {washLoads(list.basket).map((l) => (
                <li key={l.group} className="rounded-2xl border border-line p-3">
                  <p className="text-[0.875rem] font-semibold">
                    {WASH_GROUP[l.group].label} <span className="font-normal text-mute tabular-nums">{l.items.length}벌</span>
                  </p>
                  <p className="mb-2 text-[0.75rem] text-mute">{WASH_GROUP[l.group].how}</p>
                  <ul className="flex flex-wrap gap-2">
                    {l.items.map((i: Item) => (
                      <li key={i.id} className="w-14">
                        <ItemThumb item={i} className="aspect-square" />
                        <p className="mt-0.5 truncate text-[0.6875rem] text-mute">{i.name}</p>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
            <Button variant="accent" className="mt-3 w-full" onClick={() => onWashed(list.basket.map((i) => i.id))}>
              빨래 끝 · {list.basket.length}벌 옷장으로
            </Button>
          </>
        )}
      </section>
    </div>
  );
}
