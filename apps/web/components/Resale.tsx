"use client";
import { usedMarketSearch, resaleTotal, type ResaleCandidate } from "@mycodi/engine";
import { ItemThumb } from "@/components/ItemThumb";

const won = (n: number) => n.toLocaleString("ko-KR");

/** 오래 안 입은 옷을 정리 후보로 보여 주고 중고 예상 시세(예시)를 붙인다 */
export function ResalePanel({ cands, onSold }: { cands: ResaleCandidate[]; onSold: (id: string) => void }) {
  if (!cands.length) return <p className="rounded-2xl bg-panel p-3 text-[13px] text-mute">지금은 정리할 옷이 없어요. 다 잘 입고 계세요.</p>;
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-line p-4">
        <p className="text-[13px] text-mute">다 팔면 대략</p>
        <p className="text-2xl font-bold tabular-nums">{won(resaleTotal(cands))}원</p>
        <p className="mt-1 text-[12px] text-mute">예시 시세예요. 정가·보유 기간·입은 횟수로 어림한 값이라 실제 거래가와 달라요.</p>
      </div>
      <ul className="space-y-2">
        {cands.map(({ item, reason, estimate }) => (
          <li key={item.id} className="rounded-2xl border border-line p-3">
            <div className="flex items-center gap-3">
              <ItemThumb item={item} className="size-12 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-semibold">{item.name}</p>
                <p className="text-[12px] text-mute">{reason}</p>
                <p className="text-[13px] font-semibold tabular-nums">
                  {won(estimate.low)}~{won(estimate.high)}원
                  <span className="ml-1.5 font-normal text-mute">
                    {estimate.likeNew ? "새것에 가까움" : "사용감 있음"}
                    {estimate.guessed ? " · 정가 추정" : ""}
                  </span>
                </p>
              </div>
            </div>
            <div className="mt-2.5 flex gap-2">
              <a
                href={usedMarketSearch(item)}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-10 flex-1 items-center justify-center rounded-full border border-line text-[13px] font-semibold"
              >
                중고 시세 검색 ↗
              </a>
              <button onClick={() => onSold(item.id)} className="min-h-10 flex-1 rounded-full bg-ink text-[13px] font-semibold text-bg">
                정리했어요
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
