"use client";
import { useMemo, useState } from "react";
import { naverMapSearch, openSlots, salonsFor, type HairStyle } from "@mycodi/engine";
import { Button, Card } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { useHairBooking } from "@/lib/data";
import { todayStr } from "@/lib/store";

const WD = ["일", "월", "화", "수", "목", "금", "토"];
const dayLabel = (d: string, today: string) => {
  const x = new Date(d + "T00:00:00");
  const diff = Math.round((Date.parse(d) - Date.parse(today)) / 86400000);
  return diff === 0 ? "오늘" : diff === 1 ? "내일" : `${x.getMonth() + 1}/${x.getDate()}(${WD[x.getDay()]})`;
};
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

/** 이 스타일 잘하는 근처 미용실·바버샵과 빈 시간 (예시 매장) */
export function SalonCard({ style }: { style: HairStyle }) {
  const today = todayStr();
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const picks = useMemo(() => salonsFor(style), [style]);
  const [booking, setBooking] = useHairBooking();
  const [sel, setSel] = useState<{ salonId: string; date: string; time: string } | null>(null);
  const toast = useToast();
  const booked = booking && booking.date >= today ? booking : null;

  return (
    <Card className="lg:max-w-3xl">
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <h2 className="text-[17px] font-bold">{style.name} 잘하는 곳</h2>
        <a href={naverMapSearch(`남자 ${style.name} 미용실`)} target="_blank" rel="noreferrer" className="shrink-0 text-[13px] font-semibold text-ac">
          지도에서 찾기 ↗
        </a>
      </div>
      <p className="mb-3 text-[12px] text-mute">예시 매장이에요. 지도·예약 서비스를 연결하면 실제 매장과 빈 시간으로 바뀝니다.</p>

      {booked && (
        <div className="mb-3 flex items-center gap-3 rounded-2xl bg-acbg p-3">
          <p className="min-w-0 flex-1 text-[14px] text-ac">
            <b>
              {dayLabel(booked.date, today)} {booked.time}
            </b>{" "}
            {booked.salonName} · {booked.style} 예약
          </p>
          <Button
            variant="ghost"
            className="shrink-0"
            onClick={() => {
              setBooking(null);
              toast("예약을 취소했어요");
            }}
          >
            취소
          </Button>
        </div>
      )}

      <ul className="space-y-3">
        {picks.map(({ salon, price, specialist }) => {
          const slots = openSlots(salon.id, today, nowMin).filter((d) => d.times.length);
          return (
            <li key={salon.id} className="rounded-2xl border border-line p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold">
                    {salon.name}
                    {specialist && <span className="ml-1.5 inline-block whitespace-nowrap rounded-full bg-acbg px-2 py-0.5 text-[11px] font-semibold text-ac">{style.name} 잘함</span>}
                  </p>
                  <p className="text-[12px] text-mute tabular-nums">
                    {salon.kind === "barber" ? "바버샵" : "미용실"} · {salon.area} · 걸어서 {salon.walkMin}분 · ★ {salon.rating} ({salon.reviews.toLocaleString()})
                  </p>
                </div>
                <p className="shrink-0 text-right text-[14px] font-bold tabular-nums">약 {won(price.total)}</p>
              </div>
              <p className="mt-1 text-[12px] text-mute tabular-nums">
                {price.parts.join(" + ")} · {salon.tags.join(" · ")}
              </p>
              {slots.length > 0 && (
                <div className="mt-2 space-y-1.5">
                  {slots.slice(0, 2).map((d) => (
                    <div key={d.date} className="flex items-center gap-2">
                      <span className="w-14 shrink-0 text-[12px] text-mute">{dayLabel(d.date, today)}</span>
                      <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
                        {d.times.slice(0, 5).map((t) => {
                          const on = sel?.salonId === salon.id && sel.date === d.date && sel.time === t;
                          return (
                            <button
                              key={t}
                              type="button"
                              aria-pressed={on}
                              onClick={() => setSel(on ? null : { salonId: salon.id, date: d.date, time: t })}
                              className={`min-h-9 shrink-0 rounded-full px-3 text-[13px] tabular-nums ${on ? "bg-ac font-semibold text-onac" : "bg-panel"}`}
                            >
                              {t}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {sel?.salonId === salon.id && (
                <div className="mt-3 rounded-xl bg-panel p-3">
                  <p className="text-[12px] text-mute">디자이너에게 보여 줄 문구</p>
                  <p className="mt-0.5 text-[14px]">“{style.request}”</p>
                  <Button
                    className="mt-2 w-full"
                    onClick={() => {
                      setBooking({ salonId: salon.id, salonName: salon.name, date: sel.date, time: sel.time, style: style.name });
                      setSel(null);
                      toast(`${dayLabel(sel.date, today)} ${sel.time} ${salon.name} 예약했어요 (예시)`);
                    }}
                  >
                    {dayLabel(sel.date, today)} {sel.time} 예약하기
                  </Button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
