"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { COLORS, LOOKS, LIFE_STAGE, wearLife, fabricOf, MOOD_LABEL, TONE_INFO, WASH_GROUP, laundryState, resaleEstimate, toneFit, washGroup, matchLook, similarQuery, type Item } from "@mycodi/engine";
import { ShopPanel } from "@/components/Product";
import { StainGuide } from "@/components/StainGuide";
import { CareLabel } from "@/components/CareLabel";
import { HemGuide } from "@/components/HemGuide";
import { ItemThumb } from "@/components/ItemThumb";
import { OutfitBoard, itemToPiece } from "@/components/OutfitBoard";
import { Button } from "@/components/ui";
import { useCloset, useOutfits, useProfile } from "@/lib/data";
import { todayStr } from "@/lib/store";
import { CAT_LABEL } from "./ItemEditor";

const WARMTH = ["", "여름용", "얇은 긴팔", "간절기", "겨울용", "한겨울용"];
const FORMALITY = ["", "트레이닝", "캐주얼", "스마트 캐주얼", "비즈니스", "정장"];

function daysAgo(d: string, today: string) {
  return Math.round((Date.parse(today) - Date.parse(d)) / 86400000);
}

export function ItemDetail({
  item,
  onEdit,
  onToggleStored,
  onLaundry,
}: {
  item: Item;
  onEdit: () => void;
  onToggleStored?: (item: Item) => void;
  /** washed=true: 빨래 끝, false: 바구니에 넣기 */
  onLaundry?: (item: Item, washed: boolean) => void;
}) {
  const wash = laundryState(item, todayStr());
  const life = wearLife(item, todayStr());
  const wg = washGroup(item);
  const [closet] = useCloset();
  const [profile] = useProfile();
  const fit = profile.tone && item.colors[0] && (item.category === "top" || item.category === "outer") ? toneFit(item.colors[0], profile.tone) : 0;
  const [outfits] = useOutfits();
  const today = todayStr();
  const [shopping, setShopping] = useState(false);
  const [stain, setStain] = useState(false);
  const [label, setLabel] = useState(false);
  const byId = useMemo(() => new Map(closet.map((i) => [i.id, i])), [closet]);

  const n = item.wornDates.length;
  const last = item.wornDates.reduce((a, b) => (a > b ? a : b), "");
  const lastLabel = !last ? "없음" : last === today ? "오늘" : `${daysAgo(last, today)}일 전`;
  const cpw = item.source?.price && n > 0 ? Math.round(item.source.price / n) : undefined;

  const saved = outfits.filter((o) => o.itemIds.includes(item.id));
  const looks = useMemo(
    () =>
      LOOKS.map((l) => matchLook(l, closet))
        .filter((m) => m.pieces.some((p) => p.item?.id === item.id))
        .sort((a, b) => b.owned / b.total - a.owned / a.total)
        .slice(0, 4),
    [closet, item.id],
  );

  if (label)
    return (
      <div className="space-y-3">
        <button onClick={() => setLabel(false)} className="min-h-9 text-[14px] font-semibold text-ac">
          ‹ {item.name}
        </button>
        <CareLabel />
      </div>
    );
  if (stain) return <StainGuide fabric={fabricOf(item)} itemName={item.name} onBack={() => setStain(false)} />;
  if (shopping) return <ShopPanel query={similarQuery(item)} category={item.category} title={`${item.name}와 비슷한 상품`} onBack={() => setShopping(false)} narrow />;

  return (
    <div className="space-y-5">
      <div className="flex gap-4">
        <ItemThumb item={item} className="aspect-[4/5] w-32 shrink-0 lg:w-40" />
        <div className="min-w-0 flex-1 py-1">
          <p className="text-[13px] text-mute">{CAT_LABEL[item.category]}</p>
          <h3 className="text-[22px] font-bold leading-tight">{item.name}</h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {item.colors.map((c) => (
              <span key={c} className="flex items-center gap-1.5 rounded-full bg-panel px-2.5 py-1 text-[12px]">
                <span className="size-2.5 rounded-full border border-line" style={{ background: COLORS[c].hex }} />
                {COLORS[c].label}
              </span>
            ))}
            <span className="rounded-full bg-panel px-2.5 py-1 text-[12px]">{WARMTH[item.warmth]}</span>
            <span className="rounded-full bg-panel px-2.5 py-1 text-[12px]">{FORMALITY[item.formality]}</span>
          </div>
          {fit !== 0 && (
            <p className={`mt-2 text-[12px] ${fit > 0 ? "text-ac" : "text-mute"}`}>
              {fit > 0 ? `${TONE_INFO[profile.tone!].label}에 잘 맞는 색이에요` : `${TONE_INFO[profile.tone!].label}엔 얼굴 가까이 아쉬운 색 · 이너로 받쳐 입기`}
            </p>
          )}
          {item.source?.url && (
            <a href={item.source.url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-[13px] font-semibold text-ac">
              구매한 상품 보기 →
            </a>
          )}
        </div>
      </div>

      <dl className="grid grid-cols-3 divide-x divide-line rounded-2xl bg-panel py-3 text-center">
        <div>
          <dt className="text-[12px] text-mute">입은 횟수</dt>
          <dd className="mt-0.5 text-[18px] font-bold tabular-nums">{n}번</dd>
        </div>
        <div>
          <dt className="text-[12px] text-mute">마지막 착용</dt>
          <dd className="mt-0.5 text-[18px] font-bold">{lastLabel}</dd>
        </div>
        <div>
          <dt className="text-[12px] text-mute">회당 가격</dt>
          <dd className="mt-0.5 text-[18px] font-bold tabular-nums">{cpw ? `${cpw.toLocaleString()}원` : "—"}</dd>
        </div>
      </dl>
      {(() => {
        const r = resaleEstimate(item, today);
        return (
          <p className="-mt-1 px-1 text-[12px] text-mute tabular-nums">
            중고로 팔면 약 {r.low.toLocaleString("ko-KR")}~{r.high.toLocaleString("ko-KR")}원 (예시 시세{r.guessed ? ", 정가 추정" : ""})
          </p>
        );
      })()}

      {onLaundry && wash.limit !== undefined && (
        <div className="flex items-center gap-3 rounded-2xl border border-line px-3.5 py-2.5">
          <p className="min-w-0 flex-1 text-[13px]">
            {item.inLaundry ? (
              <span className="font-semibold">빨래 바구니에 있어요</span>
            ) : (
              <>
                <span className={wash.due ? "font-semibold text-ac" : ""}>{wash.due ? "빨 때가 됐어요" : `빤 뒤 ${wash.wears}번 입음`}</span>
                <span className="text-mute"> · {wash.limit === 1 ? "한 번 입으면 빨기" : `${wash.limit}번마다 빨기`}</span>
              </>
            )}
                      {wg && <span className="mt-0.5 block text-[12px] text-mute">{WASH_GROUP[wg].label} · {WASH_GROUP[wg].how}</span>}
          </p>
          <button onClick={() => onLaundry(item, !!item.inLaundry)} className="min-h-9 shrink-0 text-[13px] font-semibold text-ac">
            {item.inLaundry ? "빨래 끝" : "바구니에 넣기"}
          </button>
        </div>
      )}

      <div className="rounded-2xl border border-line px-3.5 py-2.5 text-[13px]">
        <p className="flex items-baseline justify-between gap-2">
          <span>
            <b className="font-semibold">수명</b> <span className={life.stage === "replace" ? "font-semibold text-warn" : "text-mute"}>{LIFE_STAGE[life.stage]}</span>
          </span>
          <span className="text-[12px] text-mute tabular-nums">
            {life.wears}/{life.expected}번{life.endMonth ? ` · ${Number(life.endMonth.slice(0, 4))}년 ${Number(life.endMonth.slice(5))}월쯤 교체` : ""}
          </span>
        </p>
        <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-panel" role="img" aria-label={`수명 ${Math.round(Math.min(1, life.used) * 100)}% 사용`}>
          <span className={`block h-full rounded-full ${life.stage === "replace" ? "bg-warn" : "bg-ac"}`} style={{ width: `${Math.max(3, Math.min(100, life.used * 100))}%` }} />
        </span>
        <p className="mt-1.5 text-[12px] text-mute">오래 입으려면: {life.extend}</p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => setStain(true)} className="flex min-h-11 items-center justify-between rounded-2xl border border-line px-3.5 text-[13px] hover:bg-panel">
          <span className="font-semibold">얼룩 응급처치</span>
          <span aria-hidden className="text-mute">›</span>
        </button>
        <button onClick={() => setLabel(true)} className="flex min-h-11 items-center justify-between rounded-2xl border border-line px-3.5 text-[13px] hover:bg-panel">
          <span className="font-semibold">세탁 기호 읽기</span>
          <span aria-hidden className="text-mute">›</span>
        </button>
      </div>

      {item.category === "bottom" && <HemGuide item={item} />}

      {saved.length > 0 && (
        <section>
          <h4 className="mb-2 font-bold">이 옷이 들어간 내 코디</h4>
          <ul className="grid grid-cols-2 gap-2.5">
            {saved.slice(0, 4).map((o) => (
              <li key={o.id}>
                <OutfitBoard pieces={o.itemIds.map((id) => byId.get(id)).filter((i): i is Item => !!i).map(itemToPiece)} className="aspect-square" />
                <p className="mt-1 truncate text-[13px] font-medium">{o.title}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {looks.length > 0 && (
        <section>
          <h4 className="mb-2 font-bold">이 옷으로 입을 수 있는 룩</h4>
          <ul className="space-y-2">
            {looks.map((m) => (
              <li key={m.look.id} className="flex items-center gap-3 rounded-2xl border border-line p-2.5">
                <div className="flex -space-x-3">
                  {m.pieces.slice(0, 4).map((p, i) =>
                    p.item ? (
                      <ItemThumb key={i} item={p.item} className="size-10 ring-2 ring-card" />
                    ) : (
                      <span key={i} className="grid size-10 place-items-center rounded-2xl border border-dashed border-line bg-card text-[11px] text-mute ring-2 ring-card">
                        ?
                      </span>
                    ),
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-semibold">{m.look.title}</p>
                  <p className="text-[12px] text-mute">
                    {MOOD_LABEL[m.look.mood]} · {m.owned === m.total ? "옷장으로 완성" : `${m.total - m.owned}개 더 있으면 완성`}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <Link href="/looks" className="mt-2 inline-flex min-h-11 items-center text-[14px] font-semibold text-ac">
            룩북 전체 보기 →
          </Link>
        </section>
      )}

      <div className="grid grid-cols-2 gap-2">
        <Button variant="ghost" onClick={onEdit}>
          정보 수정
        </Button>
        <Button variant="ghost" onClick={() => setShopping(true)}>
          비슷한 상품 찾기
        </Button>
        {onToggleStored && (
          <Button variant="ghost" className="col-span-2" onClick={() => onToggleStored(item)}>
            {item.stored ? "보관에서 꺼내기" : "계절 지나서 보관하기"}
          </Button>
        )}
      </div>
    </div>
  );
}
