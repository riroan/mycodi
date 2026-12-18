"use client";
import { usedMarketSearch, type ResaleCandidate } from "@mycodi/engine";
import { ItemThumb } from "@/components/ItemThumb";

/** 오래 안 입은 옷을 정리 후보로 보여 준다. 시세는 중고 거래 검색으로 */
export function ResalePanel({ cands, onSold }: { cands: ResaleCandidate[]; onSold: (id: string) => void }) {
  if (!cands.length) return <p className="rounded-2xl bg-panel p-3 text-[0.8125rem] text-mute">정리할 옷이 없어요.</p>;
  return (
    <div className="space-y-4">
      <ul className="space-y-2">
        {cands.map(({ item, reason }) => (
          <li key={item.id} className="rounded-2xl border border-line p-3">
            <div className="flex items-center gap-3">
              <ItemThumb item={item} className="size-12 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.875rem] font-semibold">{item.name}</p>
                <p className="text-[0.75rem] text-mute">{reason}</p>
              </div>
            </div>
            <div className="mt-2.5 flex gap-2">
              <a
                href={usedMarketSearch(item)}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-10 flex-1 items-center justify-center rounded-full border border-line text-[0.8125rem] font-semibold"
              >
                중고 시세 검색 ↗
              </a>
              <button onClick={() => onSold(item.id)} className="min-h-10 flex-1 rounded-full bg-ink text-[0.8125rem] font-semibold text-bg">
                정리했어요
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
