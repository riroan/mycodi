"use client";
import { saleSavings, typicalPct, upcomingSales } from "@mycodi/engine";
import { Card } from "@/components/ui";
import type { Product } from "@/lib/shop-types";
import { todayStr } from "@/lib/store";

const CAT: Record<string, string> = { outer: "아우터", top: "상의", bottom: "하의", shoes: "신발" };
const md = (d: string) => `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))}`;

/** 다가오는 시즌 세일과 찜한 상품을 그때 사면 아낄 만한 돈 (예시 일정) */
export function SalesCard({ wish, className = "" }: { wish: Product[]; className?: string }) {
  const today = todayStr();
  const sales = upcomingSales(today, 3);
  const items = wish.map((p) => ({ price: p.salePrice ?? p.price ?? 0, category: p.catalog?.category }));
  return (
    <Card className={className}>
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <h2 className="text-[17px] font-bold">다가오는 세일</h2>
        <span className="text-[12px] text-mute">예시 일정</span>
      </div>
      <ul className="divide-y divide-line">
        {sales.map((s) => {
          const sv = saleSavings(s, items);
          return (
            <li key={s.startDate} className="flex items-center gap-3 py-2.5">
              <span className={`w-14 shrink-0 text-center text-[13px] font-semibold tabular-nums ${s.ongoing ? "text-sale" : ""}`}>
                {s.ongoing ? "진행 중" : `D-${s.inDays}`}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-semibold">
                  {s.name}
                  <span className="ml-1.5 font-normal text-mute tabular-nums">
                    {md(s.startDate)}~{md(s.endDate)}
                  </span>
                </span>
                <span className="block text-[12px] text-mute tabular-nums">
                  {s.categories ? s.categories.map((c) => CAT[c]).join("·") : "전체"} 최대 {s.maxPct}% · 보통 {typicalPct(s)}%
                </span>
              </span>
              {sv.count > 0 && (
                <span className="shrink-0 text-right text-[12px] tabular-nums">
                  찜 {sv.count}개
                  <b className="block text-[13px] text-ac">약 {sv.save.toLocaleString("ko-KR")}원↓</b>
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-1 text-[12px] text-mute">급하지 않은 건 세일까지 기다려도 좋아요. 흔한 시즌 세일 시기로 만든 예시예요.</p>
    </Card>
  );
}
