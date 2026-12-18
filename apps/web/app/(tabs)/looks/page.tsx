"use client";
import { useEffect, useMemo, useState } from "react";
import {
  CATALOG,
  LOOKS,
  MOOD_LABEL,
  SEASON_LABEL,
  lookSeasons,
  seasonOf,
  type Season,
  SHOP_LABEL,
  TPO_LABEL,
  completeCost,
  matchLook,
  productToItem,
  type Category,
  type Item,
  type LookMatch,
  type Mood,
  type SavedOutfit,
} from "@mycodi/engine";
import { DressCodePanel } from "@/components/DressCode";
import { ItemThumb } from "@/components/ItemThumb";
import { LookImageButton, LookVisual, labelOf, useLookImage } from "@/components/LookImage";
import { ShopPanel } from "@/components/Product";
import {
  OutfitBoard,
  itemToPiece,
  type BoardPiece,
} from "@/components/OutfitBoard";
import { RemoteImg } from "@/components/RemoteImg";
import { useToast } from "@/components/Toast";
import {
  Button,
  Chip,
  Empty,
  Field,
  Page,
  Seg,
  Sheet,
  inputCls,
} from "@/components/ui";
import { useCloset, useHiddenLooks, useOutfits, useWear } from "@/lib/data";
import { catalogToProduct } from "@/lib/shop-types";
import { todayStr, uid } from "@/lib/store";

const CAT_ORDER: Category[] = ["outer", "top", "bottom", "shoes"];
const CAT_LABEL: Record<Category, string> = {
  outer: "아우터",
  top: "상의",
  bottom: "하의",
  shoes: "신발",
};

function lookPieces(m: LookMatch): BoardPiece[] {
  return m.pieces.map((p, i) =>
    p.item
      ? itemToPiece(p.item)
      : {
          key: "m" + i,
          category: p.piece.category,
          sub: p.piece.sub,
          colors: [p.piece.color],
          image: p.piece.image,
          name: p.piece.name,
          missing: true,
        },
  );
}

function outfitItems(o: SavedOutfit, byId: Map<string, Item>): Item[] {
  return o.itemIds.map((id) => byId.get(id)).filter((x): x is Item => !!x);
}

function lastWorn(items: Item[]): string | undefined {
  // 모든 아이템이 같은 날 입힌 날 중 가장 최근
  if (items.length === 0) return undefined;
  const common = items[0]!.wornDates.filter((d) =>
    items.every((i) => i.wornDates.includes(d)),
  );
  return common.sort().at(-1);
}

/* ---------------- 내 코디 ---------------- */

function OutfitCard({
  o,
  items,
  onOpen,
}: {
  o: SavedOutfit;
  items: Item[];
  onOpen: () => void;
}) {
  const lw = lastWorn(items);
  const li = useLookImage(items.map((i) => i.image ?? ""), o.styling, items.map((i) => labelOf(i.name, i.category, i.colors[0])));
  return (
    <>
    <button
      onClick={onOpen}
      className="lift block w-full flex-1 rounded-[24px] border border-line/70 bg-card p-3 text-left"
    >
      <LookVisual li={li} fallback={<OutfitBoard pieces={items.map(itemToPiece)} />} />
      <div className="mt-2.5 flex items-baseline justify-between gap-2 px-1">
        <p className="truncate text-[1rem] font-semibold">
          {o.pinned && <span className="mr-1 text-ac">●</span>}
          {o.title}
        </p>
        <p className="shrink-0 text-[0.75rem] text-mute">
          {lw ? `${lw.slice(5).replace("-", "/")} 입음` : "아직 안 입음"}
        </p>
      </div>
    </button>
    <LookImageButton li={li} className="mt-2" />
    </>
  );
}

/** 비어 있는 한 조각을 짧게: "남성 블랙 더비" → "블랙 더비" */
const missingLabel = (m: LookMatch) => {
  const p = m.pieces.find((x) => !x.item)!.piece;
  return p.query.replace(/^남성\s*/, "");
};

/** 룩북 카드: AI 착장 이미지가 있으면 그것을, 없으면 상품 사진 보드와 만들기 버튼 */
function LookCard({
  m,
  cost,
  onOpen,
}: {
  m: LookMatch;
  cost?: number;
  onOpen: () => void;
}) {
  const pieces = lookPieces(m);
  const li = useLookImage(pieces.map((p) => p.image ?? ""), undefined, pieces.map((p) => labelOf(p.name, p.category, p.colors[0])));
  return (
    <>
      <button
        onClick={onOpen}
        className="lift block w-full flex-1 rounded-[24px] border border-line/70 bg-card p-3 text-left"
      >
        <LookVisual li={li} fallback={<OutfitBoard pieces={pieces} />} />
        <div className="mt-2.5 px-1">
          <div className="flex items-baseline justify-between gap-2">
            <p className="truncate text-[1rem] font-semibold">{m.look.title}</p>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[0.75rem] font-semibold tabular-nums ${m.owned === m.total ? "bg-acbg text-ac" : "bg-panel text-mute"}`}
            >
              {m.owned === m.total ? "내 옷으로 완성" : `${m.owned}/${m.total} 보유`}
            </span>
          </div>
          <p className="mt-0.5 text-[0.8125rem] text-mute">
            {MOOD_LABEL[m.look.mood]} · {m.look.temp[0]}°~{m.look.temp[1]}° ·{" "}
            {m.look.tpos.map((t) => TPO_LABEL[t]).join("·")}
          </p>
          {m.owned === m.total - 1 ? (
            <p className="mt-1 truncate text-[0.8125rem] font-semibold text-ac tabular-nums">
              {missingLabel(m)}만 있으면 완성{cost ? ` · ${cost.toLocaleString()}원` : ""}
            </p>
          ) : (
            m.owned < m.total &&
            cost && (
              <p className="mt-1 text-[0.8125rem] font-semibold text-ac tabular-nums">
                {cost.toLocaleString()}원이면 완성
              </p>
            )
          )}
        </div>
      </button>
      <LookImageButton li={li} className="mt-2" />
    </>
  );
}

function Builder({
  closet,
  products,
  initial,
  onSave,
}: {
  closet: Item[];
  /** 쇼핑몰 상품(무신사·예모마일). 옷장에 없어도 골라 코디를 짤 수 있다 */
  products: Item[];
  initial?: SavedOutfit;
  onSave: (title: string, ids: string[]) => void;
}) {
  const all = [...closet, ...products];
  const [src, setSrc] = useState<"closet" | "shop">(closet.length ? "closet" : "shop");
  const [sel, setSel] = useState<Partial<Record<Category, string>>>(() => {
    const s: Partial<Record<Category, string>> = {};
    for (const id of initial?.itemIds ?? []) {
      const it = all.find((i) => i.id === id);
      if (it) s[it.category] = it.id;
    }
    return s;
  });
  const [title, setTitle] = useState(initial?.title ?? "");
  const items = CAT_ORDER.map((c) =>
    all.find((i) => i.id === sel[c]),
  ).filter((x): x is Item => !!x);
  const ok = !!sel.top && !!sel.bottom && !!sel.shoes;
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-6">
      <div className="mx-auto w-full max-w-[260px] lg:sticky lg:top-0 lg:max-w-none lg:self-start">
        <OutfitBoard
          pieces={CAT_ORDER.filter((c) => c !== "outer" || sel.outer).map(
            (c) => {
              const it = all.find((i) => i.id === sel[c]);
              return it
                ? itemToPiece(it)
                : {
                    key: c,
                    category: c,
                    sub:
                      c === "top"
                        ? "tshirt"
                        : c === "bottom"
                          ? "slacks"
                          : c === "shoes"
                            ? "sneakers"
                            : "coat",
                    colors: ["grey"],
                    name: CAT_LABEL[c],
                    missing: true,
                  };
            },
          )}
        />
        <p className="mt-2 hidden text-center text-[0.8125rem] text-mute lg:block">
          {items.length
            ? items.map((i) => i.name).join(" · ")
            : "오른쪽에서 옷을 골라 보세요"}
        </p>
      </div>
      <div className="min-w-0 space-y-4">
        <Seg
          value={src}
          onChange={setSrc}
          options={[
            { v: "closet", label: `내 옷장 ${closet.length}` },
            { v: "shop", label: `전체 상품 ${products.length}` },
          ]}
        />
        {CAT_ORDER.map((c) => {
          const list = (src === "closet" ? closet : products).filter(
            (i) => i.category === c,
          );
          return (
            <div key={c} role="group" aria-label={CAT_LABEL[c]}>
              <p className="mb-1.5 text-[0.8125rem] text-mute">
                {CAT_LABEL[c]}
                {c === "outer" && " (선택)"}
              </p>
              <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">
                {c === "outer" && (
                  <button
                    onClick={() => setSel({ ...sel, outer: undefined })}
                    aria-pressed={!sel.outer}
                    className={`grid h-20 w-16 shrink-0 place-items-center rounded-2xl text-[0.75rem] ${!sel.outer ? "bg-ink text-bg" : "bg-panel text-mute"}`}
                  >
                    없음
                  </button>
                )}
                {list.map((i) => (
                  <button
                    key={i.id}
                    onClick={() => setSel({ ...sel, [c]: i.id })}
                    aria-pressed={sel[c] === i.id}
                    aria-label={i.name}
                    className={`shrink-0 rounded-2xl p-0.5 ${sel[c] === i.id ? "ring-2 ring-ac" : ""}`}
                  >
                    <ItemThumb item={i} className="h-20 w-16" />
                    {/* 사진 없는 옷은 그림이 같아 보이므로 이름과 상태를 같이 */}
                    <span className={`mt-0.5 block w-16 truncate text-center text-[0.6875rem] ${sel[c] === i.id ? "font-semibold text-ink" : "text-mute"}`}>{i.name}</span>
                    {(i.stored || i.inLaundry) && <span className="block w-16 text-center text-[0.625rem] text-warn">{i.stored ? "보관 중" : "빨래"}</span>}
                    {src === "shop" && i.source?.price && (
                      <span className="mt-0.5 block w-16 text-center text-[0.6875rem] text-mute tabular-nums">
                        {i.source.price.toLocaleString()}원
                      </span>
                    )}
                  </button>
                ))}
                {list.length === 0 && (
                  <p className="py-6 text-[0.8125rem] text-mute">
                    {src === "closet"
                      ? `옷장에 ${CAT_LABEL[c]}가 없습니다.`
                      : "상품이 없습니다."}
                  </p>
                )}
              </div>
            </div>
          );
        })}
        <Field label="코디 이름">
          <input
            className={inputCls}
            value={title}
            placeholder={
              items
                .map((i) => i.name)
                .slice(0, 2)
                .join(" + ") || "예: 금요일 출근룩"
            }
            onChange={(e) => setTitle(e.target.value)}
          />
        </Field>
        <Button
          className="w-full"
          disabled={!ok}
          onClick={() =>
            onSave(
              title.trim() ||
                items
                  .map((i) => i.name)
                  .slice(0, 2)
                  .join(" + "),
              items.map((i) => i.id),
            )
          }
        >
          {ok ? "저장" : "상의·하의·신발을 골라 주세요"}
        </Button>
      </div>
    </div>
  );
}

/* ---------------- 페이지 ---------------- */

export default function LooksPage() {
  const [closet] = useCloset();
  const [outfits, setOutfits] = useOutfits();
  const [hidden, setHidden] = useHiddenLooks();
  const { log, wear } = useWear();
  const toast = useToast();
  const [tab, setTab] = useState<"mine" | "book" | "code">("mine");
  const [season, setSeason] = useState<Season | "all">(() => seasonOf(new Date().getMonth()));
  useEffect(() => {
    if (new URLSearchParams(location.search).get("code")) {
      setTab("code");
      history.replaceState(null, "", "/looks");
    }
    const on = () => setTab("code");
    window.addEventListener("mycodi:dresscode", on);
    return () => window.removeEventListener("mycodi:dresscode", on);
  }, []);
  const [mood, setMood] = useState<Mood | "all">("all");
  // 옷장 기준 거르기: 전부 있음 / 하나만 없음
  const [own, setOwn] = useState<"all" | "full" | "one">("all");
  const [open, setOpen] = useState<SavedOutfit | null>(null);
  const [openLook, setOpenLook] = useState<LookMatch | null>(null);
  const [shopFor, setShopFor] = useState<{ query: string; name: string } | null>(null);
  const [building, setBuilding] = useState<SavedOutfit | "new" | null>(null);
  const [renaming, setRenaming] = useState(false);
  const today = todayStr();

  // 쇼핑몰 상품도 옷처럼 다뤄 코디에 넣을 수 있게 한다 (id = 상품 id)
  const products = useMemo(
    () => CATALOG.map((p) => productToItem(p, p.id, "")),
    [],
  );
  const shopById = useMemo(() => new Map(CATALOG.map((p) => [p.id, p])), []);
  const shopIdByUrl = useMemo(() => new Map(CATALOG.flatMap((p) => (p.url ? [[p.url, p.id] as const] : []))), []);
  // 룩의 조각마다 내 옷, 없으면 같은 상품 id. 하나라도 못 찾으면 undefined
  const lookIds = (m: LookMatch) => {
    const ids = m.pieces.map((p) => p.item?.id ?? (p.piece.url ? shopIdByUrl.get(p.piece.url) : undefined));
    return ids.every(Boolean) ? (ids as string[]) : undefined;
  };
  const owned = useMemo(() => new Set(closet.map((i) => i.id)), [closet]);
  const byId = useMemo(
    () => new Map([...products, ...closet].map((i) => [i.id, i])),
    [products, closet],
  );
  const mine = useMemo(
    () =>
      outfits
        .map((o) => ({ o, items: outfitItems(o, byId) }))
        .filter((x) => x.items.length >= 2)
        .sort(
          (a, b) =>
            Number(!!b.o.pinned) - Number(!!a.o.pinned) ||
            b.o.createdAt.localeCompare(a.o.createdAt),
        ),
    [outfits, byId],
  );
  const lookSeasonsOf = (id?: string) => {
    const l = id ? LOOKS.find((x) => x.id === id) : undefined;
    return l ? lookSeasons(l.temp) : undefined;
  };

  // 계절을 정해 두지 않은 코디(직접 만든 것)는 어느 계절에서나 보인다
  const inSeason = (o: SavedOutfit, s: Season) => {
    const ss = o.seasons?.length ? o.seasons : lookSeasonsOf(o.lookId);
    return !ss?.length || ss.includes(s);
  };
  const mineShown = season === "all" ? mine : mine.filter((x) => inSeason(x.o, season));
  const visibleLooks = useMemo(() => LOOKS.filter((l) => !hidden.includes(l.id)), [hidden]);
  const matched = useMemo(
    () =>
      visibleLooks
        .filter((l) => (mood === "all" || l.mood === mood) && (season === "all" || lookSeasons(l.temp).includes(season)))
        .map((l) => matchLook(l, closet))
        .sort((a, b) => b.owned / b.total - a.owned / a.total),
    [closet, mood, season, visibleLooks],
  );
  const complete = matched.filter((m) => m.owned === m.total);
  const oneShort = matched.filter((m) => m.owned === m.total - 1);

  function hideLook(id: string) {
    setHidden((h) => [...h, id]);
    setOpenLook(null);
    toast("룩북에서 뺐어요", { label: "되돌리기", run: () => setHidden((h) => h.filter((x) => x !== id)) });
  }
  const costs = useMemo(() => new Map(matched.map((m) => [m.look.id, completeCost(m)?.total])), [matched]);
  // 하나만 없는 룩은 싸게 채울 수 있는 것부터
  const book =
    own === "full"
      ? complete
      : own === "one"
        ? [...oneShort].sort((a, b) => (costs.get(a.look.id) ?? Infinity) - (costs.get(b.look.id) ?? Infinity))
        : matched;

  function wearToday(ids: string[], title: string) {
    const prev = log[today];
    wear(today, { itemIds: ids, title });
    toast(`오늘 “${title}” 입은 걸로 기록했어요`, {
      label: "되돌리기",
      run: () => wear(today, prev ?? null),
    });
  }

  function saveOutfit(title: string, ids: string[], lookId?: string) {
    if (building && building !== "new") {
      const id = building.id;
      setOutfits((os) =>
        os.map((o) => (o.id === id ? { ...o, title, itemIds: ids } : o)),
      );
      toast("코디를 고쳤어요");
    } else {
      setOutfits((os) => [
        {
          id: uid(),
          title,
          itemIds: ids,
          lookId,
          // 룩북에서 저장하면 그 룩의 계절을 따라 내 코디 계절 필터에 맞게 보인다
          seasons: lookSeasonsOf(lookId),
          createdAt: new Date().toISOString(),
        },
        ...os,
      ]);
      toast("내 코디에 저장했어요");
    }
    setBuilding(null);
    setOpen(null);
  }

  function remove(o: SavedOutfit) {
    setOutfits((os) => os.filter((x) => x.id !== o.id));
    setOpen(null);
    toast("코디를 지웠어요", {
      label: "되돌리기",
      run: () => setOutfits((os) => [o, ...os]),
    });
  }

  const openItems = open ? outfitItems(open, byId) : [];
  const openLi = useLookImage(openItems.map((i) => i.image ?? ""), open?.styling, openItems.map((i) => labelOf(i.name, i.category, i.colors[0])));
  const openPieces = openLook ? lookPieces(openLook) : [];
  const lookLi = useLookImage(openPieces.map((p) => p.image ?? ""), undefined, openPieces.map((p) => labelOf(p.name, p.category, p.colors[0])));
  const openMissing = openItems.filter((i) => !owned.has(i.id));

  return (
    <Page
      title="코디"
      right={
        <button
          onClick={() => setBuilding("new")}
          className="flex min-h-11 items-center rounded-full bg-ink px-4 text-sm font-semibold text-bg"
        >
          + 코디 만들기
        </button>
      }
      sub={
        <div className="max-w-sm">
          <Seg
            value={tab}
            options={[
              { v: "mine", label: `내 코디 ${mine.length}` },
              { v: "book", label: `룩북 ${visibleLooks.length}` },
              { v: "code", label: "드레스코드" },
            ]}
            onChange={setTab}
          />
        </div>
      }
    >
      {tab === "code" ? (
        <DressCodePanel />
      ) : tab === "mine" ? (
        mine.length === 0 ? (
          <Empty
            title="저장한 코디가 없습니다"
            body="옷장에서 골라 직접 만들거나, 룩북에서 내 옷으로 완성되는 룩을 저장해 보세요."
            action={
              <>
                <Button onClick={() => setBuilding("new")}>코디 만들기</Button>
                <Button variant="ghost" onClick={() => setTab("book")}>
                  룩북 보기
                </Button>
              </>
            }
          />
        ) : (
          <>
          <div className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0">
            <Chip on={season === "all"} onClick={() => setSeason("all")}>
              전체
            </Chip>
            {(Object.keys(SEASON_LABEL) as Season[]).map((s) => (
              <Chip key={s} on={season === s} onClick={() => setSeason(s)}>
                {SEASON_LABEL[s]} {mine.filter((x) => inSeason(x.o, s)).length}
              </Chip>
            ))}
          </div>
          {mineShown.length === 0 && (
            <p className="py-12 text-center text-mute">이 계절에 입을 코디가 없어요.</p>
          )}
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {mineShown.map(({ o, items }) => (
              <li key={o.id} className="flex flex-col">
                <OutfitCard o={o} items={items} onOpen={() => setOpen(o)} />
              </li>
            ))}
          </ul>
          </>
        )
      ) : (
        <>
          <div className="no-scrollbar -mx-4 mb-2 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0">
            <Chip on={season === "all"} onClick={() => setSeason("all")}>
              사계절
            </Chip>
            {(Object.keys(SEASON_LABEL) as Season[]).map((s) => (
              <Chip key={s} on={season === s} onClick={() => setSeason(s)}>
                {SEASON_LABEL[s]} {visibleLooks.filter((l) => lookSeasons(l.temp).includes(s)).length}
              </Chip>
            ))}
          </div>
          <div className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0">
            <Chip on={own === "full"} onClick={() => setOwn((v) => (v === "full" ? "all" : "full"))}>
              내 옷으로 완성 {complete.length}
            </Chip>
            <Chip on={own === "one"} onClick={() => setOwn((v) => (v === "one" ? "all" : "one"))}>
              1개만 더 {oneShort.length}
            </Chip>
            <span
              className="mx-1 w-px shrink-0 self-stretch bg-line"
              aria-hidden
            />
            <Chip on={mood === "all"} onClick={() => setMood("all")}>
              전체
            </Chip>
            {(Object.keys(MOOD_LABEL) as Mood[]).map((m) => (
              <Chip key={m} on={mood === m} onClick={() => setMood(m)}>
                {MOOD_LABEL[m]}
              </Chip>
            ))}
          </div>
          {book.length === 0 && (
            <p className="py-12 text-center text-mute">
              조건에 맞는 룩이 없어요.
            </p>
          )}
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {book.map((m) => (
              <li key={m.look.id} className="flex flex-col">
                <LookCard m={m} cost={costs.get(m.look.id)} onOpen={() => setOpenLook(m)} />
              </li>
            ))}
          </ul>
          {hidden.length > 0 && (
            <button onClick={() => setHidden([])} className="mx-auto mt-4 block min-h-11 px-3 text-[0.8125rem] text-mute underline underline-offset-2">
              뺀 룩 {hidden.length}개 다시 보이기
            </button>
          )}
        </>
      )}

      {/* 내 코디 상세 */}
      <Sheet
        open={!!open}
        onClose={() => (setOpen(null), setRenaming(false))}
        title={open?.title ?? ""}
      >
        {open && (
          <div className="space-y-4">
            <OutfitBoard pieces={openItems.map(itemToPiece)} />
            <LookImageButton li={openLi} redo />
            {(open.seasons?.length || open.styling) && (
              <p className="text-[0.875rem] text-mute">
                {open.seasons?.map((x) => SEASON_LABEL[x]).join("·")}
                {open.seasons?.length && open.styling ? " · " : ""}
                {open.styling}
              </p>
            )}
            {renaming ? (
              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  const t = String(new FormData(e.currentTarget).get("title") ?? "").trim();
                  if (t) setOutfits((os) => os.map((o) => (o.id === open.id ? { ...o, title: t } : o)));
                  setOpen({ ...open, title: t || open.title });
                  setRenaming(false);
                }}
              >
                <input name="title" aria-label="코디 이름" className={inputCls} defaultValue={open.title} autoFocus maxLength={40} />
                <Button type="submit">저장</Button>
                <Button type="button" variant="ghost" onClick={() => setRenaming(false)}>
                  취소
                </Button>
              </form>
            ) : null}
            <ul className="divide-y divide-line">
              {openItems.map((i) => (
                <li key={i.id} className="flex items-center gap-3 py-2">
                  <ItemThumb item={i} className="h-12 w-12 shrink-0" />
                  <span className="min-w-0 flex-1 truncate">{i.name}</span>
                  {owned.has(i.id) ? (
                    <span className="shrink-0 text-[0.8125rem] text-mute tabular-nums">
                      {i.wornDates.length}번
                    </span>
                  ) : (
                    <a
                      href={catalogToProduct(shopById.get(i.id)!).url}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 rounded-xl bg-panel px-3 py-2 text-[0.8125rem] font-semibold tabular-nums"
                    >
                      {i.source?.price?.toLocaleString()}원 ·{" "}
                      {SHOP_LABEL[shopById.get(i.id)?.shop ?? "musinsa"]} ↗
                    </a>
                  )}
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-2 gap-2">
              {openMissing.length === 0 ? (
                <Button
                  className="col-span-2"
                  onClick={() => (
                    wearToday(open.itemIds, open.title),
                    setOpen(null)
                  )}
                >
                  오늘 이거 입기
                </Button>
              ) : (
                <p className="col-span-2 text-center text-[0.8125rem] text-mute">
                  옷장에 없는 {openMissing.length}개를 채우면{" "}
                  <b className="text-ink tabular-nums">
                    {openMissing
                      .reduce((s, i) => s + (i.source?.price ?? 0), 0)
                      .toLocaleString()}
                    원
                  </b>
                </p>
              )}
              <Button
                variant="ghost"
                onClick={() => (setBuilding(open), setOpen(null))}
              >
                아이템 바꾸기
              </Button>
              <Button variant="ghost" onClick={() => setRenaming(true)}>
                이름 바꾸기
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setOutfits((os) =>
                    os.map((o) =>
                      o.id === open.id ? { ...o, pinned: !o.pinned } : o,
                    ),
                  );
                  setOpen({ ...open, pinned: !open.pinned });
                }}
              >
                {open.pinned ? "고정 해제" : "맨 위에 고정"}
              </Button>
              <Button
                variant="ghost"
                className="text-warn"
                onClick={() => remove(open)}
              >
                삭제
              </Button>
            </div>
          </div>
        )}
      </Sheet>

      {/* 룩북 상세 */}
      <Sheet
        open={!!openLook}
        onClose={() => (setOpenLook(null), setShopFor(null))}
        title={openLook?.look.title ?? ""}
        wide={!!shopFor}
      >
        {openLook && shopFor && <ShopPanel query={shopFor.query} title={shopFor.name} onBack={() => setShopFor(null)} />}
        {openLook && !shopFor && (
          <div className="space-y-4">
            <OutfitBoard pieces={lookPieces(openLook)} />
            <LookImageButton li={lookLi} redo />
            <p className="text-[0.9375rem]">{openLook.look.summary}</p>
            <ul className="divide-y divide-line">
              {openLook.pieces.map((p, i) => (
                <li key={i} className="flex items-center gap-3 py-2.5">
                  {p.item ? (
                    <ItemThumb item={p.item} className="h-12 w-12 shrink-0" />
                  ) : p.piece.image ? (
                    <RemoteImg src={p.piece.image} className="h-12 w-12 shrink-0 rounded-2xl object-cover" fallback={<div className="h-12 w-12 shrink-0 rounded-2xl border border-dashed border-line" />} />
                  ) : (
                    <div className="h-12 w-12 shrink-0 rounded-2xl border border-dashed border-line" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate">{p.piece.name}</p>
                    <p className="truncate text-[0.8125rem] text-mute">
                      {p.item
                        ? `내 옷: ${p.item.name}${p.quality === "similar" ? " (비슷한 옷)" : ""}`
                        : p.piece.price
                          ? `옷장에 없음 · ${p.piece.price.toLocaleString()}원`
                          : "옷장에 없음"}
                    </p>
                  </div>
                  {!p.item && p.piece.url && (
                    <a
                      href={p.piece.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex min-h-10 shrink-0 items-center rounded-xl bg-panel px-3 text-[0.8125rem] font-semibold"
                    >
                      상품 보기 ↗
                    </a>
                  )}
                  {!p.item && !p.piece.url && (
                    <button
                      onClick={() => setShopFor({ query: p.piece.query, name: p.piece.name })}
                      className="flex min-h-10 shrink-0 items-center rounded-xl bg-panel px-3 text-[0.8125rem] font-semibold"
                    >
                      상품 보기
                    </button>
                  )}
                </li>
              ))}
            </ul>
            <div className="rounded-2xl bg-panel p-3">
              <p className="mb-1 text-[0.8125rem] font-semibold">입을 때 팁</p>
              <ul className="list-disc space-y-0.5 pl-5 text-[0.875rem]">
                {openLook.look.tips.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            {openLook.owned === openLook.total ? (
              <div className="grid grid-cols-2 gap-2">
                <Button
                  onClick={() => (
                    wearToday(
                      openLook.pieces.map((p) => p.item!.id),
                      openLook.look.title,
                    ),
                    setOpenLook(null)
                  )}
                >
                  오늘 입기
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    saveOutfit(
                      openLook.look.title,
                      openLook.pieces.map((p) => p.item!.id),
                      openLook.look.id,
                    );
                    setOpenLook(null);
                  }}
                >
                  내 코디로 저장
                </Button>
              </div>
            ) : (
              <p className="text-[0.875rem] text-mute">
                없는 {openLook.total - openLook.owned}개를 채우면 이 룩을 내
                코디로 저장할 수 있어요.
                {costs.get(openLook.look.id) ? (
                  <>
                    {" "}골라 둔 상품으로 <b className="text-ink tabular-nums">{costs.get(openLook.look.id)!.toLocaleString()}원</b>이면 돼요.
                  </>
                ) : null}
              </p>
            )}
            {openLook.owned < openLook.total && lookIds(openLook) && (
              <Button
                variant="ghost"
                className="w-full"
                onClick={() => {
                  saveOutfit(openLook.look.title, lookIds(openLook)!, openLook.look.id);
                  setOpenLook(null);
                }}
              >
                빈 칸은 상품으로 채워 내 코디에 저장
              </Button>
            )}
            <Button variant="ghost" className="w-full text-warn" onClick={() => hideLook(openLook.look.id)}>
              룩북에서 빼기
            </Button>
          </div>
        )}
      </Sheet>

      <Sheet
        wide
        open={building !== null}
        onClose={() => setBuilding(null)}
        title={building === "new" ? "코디 만들기" : "코디 고치기"}
      >
        {building !== null && (
          <Builder
            key={building === "new" ? "new" : building.id}
            closet={closet}
            products={products}
            initial={building === "new" ? undefined : building}
            onSave={(t, ids) => saveOutfit(t, ids)}
          />
        )}
      </Sheet>
    </Page>
  );
}
