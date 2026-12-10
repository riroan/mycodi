"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  fmtKg,
  monthRecap,
  nextMonth,
  prevMonth,
  type Item,
  type ReportInput,
} from "@mycodi/engine";
import { ItemThumb } from "@/components/ItemThumb";
import { Card } from "@/components/ui";

function Delta({
  v,
  unit = "",
  good = "up",
}: {
  v: number;
  unit?: string;
  good?: "up" | "down";
}) {
  if (!v) return <span className="text-[12px] text-mute">지난달과 같음</span>;
  const better = good === "up" ? v > 0 : v < 0;
  return (
    <span
      className={`text-[12px] tabular-nums ${better ? "font-semibold text-ac" : "text-mute"}`}
    >
      지난달보다 {v > 0 ? "+" : "−"}
      {Math.abs(v)}
      {unit}
    </span>
  );
}

function Tile({
  label,
  value,
  sub,
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-panel px-3.5 py-3">
      <p className="text-[12px] text-mute">{label}</p>
      <p className="mt-0.5 text-[22px] font-bold leading-tight tabular-nums">
        {value}
      </p>
      {sub && <p className="mt-0.5">{sub}</p>}
    </div>
  );
}

/** 한 달 돌아보기: 운동·피부·코디·몸·수면·관리를 달 단위로, 지난달과 비교 */
export function MonthRecapCard({
  input,
  today,
  closet,
}: {
  input: ReportInput;
  today: string;
  closet: Item[];
}) {
  const thisMonth = today.slice(0, 7);
  const [month, setMonth] = useState(thisMonth);
  const r = useMemo(
    () => monthRecap(input, month, today),
    [input, month, today],
  );
  const p = useMemo(
    () => monthRecap(input, prevMonth(month), today),
    [input, month, today],
  );
  const byId = useMemo(() => new Map(closet.map((i) => [i.id, i])), [closet]);
  const m = Number(month.slice(5));
  const isThis = month === thisMonth;
  const empty =
    !r.workouts &&
    !r.wornDays &&
    !r.skinRate &&
    !r.sleepNights &&
    !r.weight &&
    !r.care.length;
  const hm = (min: number) => `${Math.floor(min / 60)}시간 ${min % 60}분`;

  return (
    <Card className="mt-3 lg:mt-5">
      <div className="mb-3 flex items-center gap-2">
        <h2 className="flex-1 text-[17px] font-bold">
          {m}월 한 달{" "}
          <span className="text-[13px] font-normal text-mute">
            {isThis ? `${r.days}일째` : "돌아보기"}
          </span>
        </h2>
        <button
          onClick={() => setMonth(prevMonth(month))}
          className="grid size-9 place-items-center rounded-full bg-panel"
          aria-label="지난달"
        >
          ‹
        </button>
        <button
          onClick={() => setMonth(nextMonth(month))}
          disabled={isThis}
          className="grid size-9 place-items-center rounded-full bg-panel disabled:opacity-30"
          aria-label="다음 달"
        >
          ›
        </button>
      </div>
      {empty ? (
        <p className="py-4 text-[14px] text-mute">
          이 달엔 아직 기록이 없어요.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            <Tile
              label="운동"
              value={`${r.workouts}회`}
              sub={<Delta v={r.workouts - p.workouts} unit="회" />}
            />
            <Tile
              label="볼륨"
              value={
                r.volume ? `${fmtKg(Math.round(r.volume / 100) / 10)}t` : "—"
              }
              sub={
                r.prs ? (
                  <span className="text-[12px] text-mute">
                    최고 기록 {r.prs}번
                  </span>
                ) : undefined
              }
            />
            <Tile
              label="스킨케어 지킨 날"
              value={`${r.skinRate}%`}
              sub={<Delta v={r.skinRate - p.skinRate} unit="%p" />}
            />
            <Tile
              label="코디 기록"
              value={`${r.wornDays}일`}
              sub={
                <span className="text-[12px] text-mute">
                  옷 {r.distinctItems}벌을 돌려 입음
                </span>
              }
            />
            <Tile
              label="몸무게"
              value={
                r.weight
                  ? `${r.weight.delta > 0 ? "+" : r.weight.delta < 0 ? "−" : ""}${fmtKg(Math.abs(r.weight.delta))}kg`
                  : "—"
              }
              sub={
                r.weight ? (
                  <span className="text-[12px] text-mute tabular-nums">
                    {fmtKg(r.weight.from)} → {fmtKg(r.weight.to)}
                  </span>
                ) : (
                  <span className="text-[12px] text-mute">
                    두 번 이상 재면 보여요
                  </span>
                )
              }
            />
            <Tile
              label="평균 수면"
              value={r.sleepAvg ? hm(r.sleepAvg) : "—"}
              sub={
                <span className="text-[12px] text-mute">
                  {r.sleepNights}일 기록
                </span>
              }
            />
          </div>
          {(r.top.length > 0 || r.care.length > 0) && (
            <div className="mt-4 grid grid-cols-1 gap-4 border-t border-line pt-4 sm:grid-cols-2">
              {r.top.length > 0 && (
                <div>
                  <p className="mb-2 text-[13px] text-mute">
                    가장 많이 입은 옷
                  </p>
                  <ul className="grid max-w-sm grid-cols-3 gap-2">
                    {r.top.map((t) => {
                      const it = byId.get(t.id);
                      if (!it) return null;
                      return (
                        <li key={t.id} className="min-w-0">
                          <ItemThumb
                            item={it}
                            className="aspect-square w-full"
                          />
                          <p className="mt-1 truncate text-[12px]">{it.name}</p>
                          <p className="text-[11px] text-mute">{t.n}번</p>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
              {r.care.length > 0 && (
                <div>
                  <p className="mb-2 text-[13px] text-mute">챙긴 관리</p>
                  <ul className="flex flex-wrap gap-1.5">
                    {r.care.map((c) => (
                      <li
                        key={c.label}
                        className="rounded-full bg-panel px-3 py-1.5 text-[13px]"
                      >
                        {c.label} <b className="tabular-nums">{c.n}</b>번
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/care/routine"
                    className="mt-2 inline-block text-[13px] text-mute"
                  >
                    관리 주기 →
                  </Link>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </Card>
  );
}
