"use client";
import { useEffect, useMemo, useState } from "react";
import {
  LOOKS,
  MOOD_LABEL,
  TPO_LABEL,
  completeCost,
  latestWeight,
  matchLook,
  similarSaves,
  type Category,
  type Item,
  type LookMatch,
  type Mood,
  type SavedOutfit,
} from "@mycodi/engine";
import { DressCodePanel } from "@/components/DressCode";
import { ItemThumb } from "@/components/ItemThumb";
import { ShopPanel } from "@/components/Product";
import {
  OutfitBoard,
  itemToPiece,
  type BoardPiece,
} from "@/components/OutfitBoard";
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
import { useBodyLog, useCloset, useOutfits, useProfile, useWear } from "@/lib/data";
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
  return (
    <button
      onClick={onOpen}
      className="lift block h-full w-full rounded-[24px] border border-line/70 bg-card p-3 text-left"
    >
      <OutfitBoard pieces={items.map(itemToPiece)} />
      <div className="mt-2.5 flex items-baseline justify-between gap-2 px-1">
        <p className="truncate text-[16px] font-semibold">
          {o.pinned && <span className="mr-1 text-ac">●</span>}
          {o.title}
        </p>
        <p className="shrink-0 text-[12px] text-mute">
          {lw ? `${lw.slice(5).replace("-", "/")} 입음` : "아직 안 입음"}
        </p>
      </div>
    </button>
  );
}

function Builder({
  closet,
  initial,
  onSave,
}: {
  closet: Item[];
  initial?: SavedOutfit;
  onSave: (title: string, ids: string[]) => void;
}) {
  const [sel, setSel] = useState<Partial<Record<Category, string>>>(() => {
    const s: Partial<Record<Category, string>> = {};
    for (const id of initial?.itemIds ?? []) {
      const it = closet.find((i) => i.id === id);
      if (it) s[it.category] = it.id;
    }
    return s;
  });
  const [title, setTitle] = useState(initial?.title ?? "");
  const items = CAT_ORDER.map((c) =>
    closet.find((i) => i.id === sel[c]),
  ).filter((x): x is Item => !!x);
  const ok = !!sel.top && !!sel.bottom && !!sel.shoes;
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-6">
      <div className="mx-auto w-full max-w-[260px] lg:sticky lg:top-0 lg:max-w-none lg:self-start">
        <OutfitBoard
          pieces={CAT_ORDER.filter((c) => c !== "outer" || sel.outer).map(
            (c) => {
              const it = closet.find((i) => i.id === sel[c]);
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
        <p className="mt-2 hidden text-center text-[13px] text-mute lg:block">
          {items.length
            ? items.map((i) => i.name).join(" · ")
            : "오른쪽에서 옷을 골라 보세요"}
        </p>
      </div>
      <div className="min-w-0 space-y-4">
        {CAT_ORDER.map((c) => {
          const list = closet.filter((i) => i.category === c);
          return (
            <div key={c}>
              <p className="mb-1.5 text-[13px] text-mute">
                {CAT_LABEL[c]}
                {c === "outer" && " (선택)"}
              </p>
              <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">
                {c === "outer" && (
                  <button
                    onClick={() => setSel({ ...sel, outer: undefined })}
                    aria-pressed={!sel.outer}
                    className={`grid h-20 w-16 shrink-0 place-items-center rounded-2xl text-[12px] ${!sel.outer ? "bg-ink text-bg" : "bg-panel text-mute"}`}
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
                  </button>
                ))}
                {list.length === 0 && (
                  <p className="py-6 text-[13px] text-mute">
                    옷장에 {CAT_LABEL[c]}가 없습니다.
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
  const { log, wear } = useWear();
  const toast = useToast();
  const [tab, setTab] = useState<"mine" | "book" | "code">("mine");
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
  const [onlyOwned, setOnlyOwned] = useState(false);
  const [bySimilar, setBySimilar] = useState(false);
  const [profile] = useProfile();
  const [body] = useBodyLog();
  const myH = profile.height;
  const myW = latestWeight(body, profile.weight);
  const [open, setOpen] = useState<SavedOutfit | null>(null);
  const [openLook, setOpenLook] = useState<LookMatch | null>(null);
  const [shopFor, setShopFor] = useState<{ query: string; name: string } | null>(null);
  const [building, setBuilding] = useState<SavedOutfit | "new" | null>(null);
  const [renaming, setRenaming] = useState(false);
  const today = todayStr();

  const byId = useMemo(() => new Map(closet.map((i) => [i.id, i])), [closet]);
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
  const book = useMemo(
    () =>
      LOOKS.filter((l) => mood === "all" || l.mood === mood)
        .map((l) => matchLook(l, closet))
        .filter((m) => !onlyOwned || m.owned === m.total)
        .map((m) => ({ ...m, similar: myH && myW ? similarSaves(m.look.id, myH, myW) : undefined }))
        .sort((a, b) => (bySimilar ? (b.similar ?? 0) - (a.similar ?? 0) : 0) || b.owned / b.total - a.owned / a.total),
    [closet, mood, onlyOwned, bySimilar, myH, myW],
  );
  const costs = useMemo(() => new Map(book.map((m) => [m.look.id, completeCost(m)?.total])), [book]);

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
              { v: "book", label: `룩북 ${LOOKS.length}` },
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
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {mine.map(({ o, items }) => (
              <li key={o.id}>
                <OutfitCard o={o} items={items} onOpen={() => setOpen(o)} />
              </li>
            ))}
          </ul>
        )
      ) : (
        <>
          <div className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0">
            <Chip on={mood === "all"} onClick={() => setMood("all")}>
              전체
            </Chip>
            {(Object.keys(MOOD_LABEL) as Mood[]).map((m) => (
              <Chip key={m} on={mood === m} onClick={() => setMood(m)}>
                {MOOD_LABEL[m]}
              </Chip>
            ))}
            <span
              className="mx-1 w-px shrink-0 self-stretch bg-line"
              aria-hidden
            />
            <Chip on={onlyOwned} onClick={() => setOnlyOwned((v) => !v)}>
              옷장으로 완성
            </Chip>
            {myH && myW && (
              <Chip on={bySimilar} onClick={() => setBySimilar((v) => !v)}>
                비슷한 체형 인기순
              </Chip>
            )}
          </div>
          {book.length === 0 && (
            <p className="py-12 text-center text-mute">
              조건에 맞는 룩이 없어요.
            </p>
          )}
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {book.map((m) => (
              <li key={m.look.id}>
                <button
                  onClick={() => setOpenLook(m)}
                  className="lift block h-full w-full rounded-[24px] border border-line/70 bg-card p-3 text-left"
                >
                  <OutfitBoard pieces={lookPieces(m)} />
                  <div className="mt-2.5 px-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-[16px] font-semibold">
                        {m.look.title}
                      </p>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[12px] font-semibold tabular-nums ${m.owned === m.total ? "bg-acbg text-ac" : "bg-panel text-mute"}`}
                      >
                        {m.owned === m.total
                          ? "내 옷으로 완성"
                          : `${m.owned}/${m.total} 보유`}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[13px] text-mute">
                      {MOOD_LABEL[m.look.mood]} · {m.look.temp[0]}°~
                      {m.look.temp[1]}° ·{" "}
                      {m.look.tpos.map((t) => TPO_LABEL[t]).join("·")}
                    </p>
                    {bySimilar && m.similar !== undefined && (
                      <p className="mt-1 text-[13px] text-mute tabular-nums">
                        {m.similar > 0 ? `${myH}cm·${myW}kg 안팎 ${m.similar}명이 저장 (예시)` : "비슷한 체형 저장 아직 없음 (예시)"}
                      </p>
                    )}
                    {m.owned < m.total && costs.get(m.look.id) && (
                      <p className="mt-1 text-[13px] font-semibold text-ac tabular-nums">
                        {costs.get(m.look.id)!.toLocaleString()}원이면 완성
                      </p>
                    )}
                  </div>
                </button>
              </li>
            ))}
          </ul>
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
            {renaming ? (
              <div className="flex gap-2">
                <input
                  className={inputCls}
                  defaultValue={open.title}
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const t = e.currentTarget.value.trim();
                      if (t)
                        setOutfits((os) =>
                          os.map((o) =>
                            o.id === open.id ? { ...o, title: t } : o,
                          ),
                        );
                      setOpen({ ...open, title: t || open.title });
                      setRenaming(false);
                    }
                  }}
                />
                <Button variant="ghost" onClick={() => setRenaming(false)}>
                  취소
                </Button>
              </div>
            ) : null}
            <ul className="divide-y divide-line">
              {openItems.map((i) => (
                <li key={i.id} className="flex items-center gap-3 py-2">
                  <ItemThumb item={i} className="h-12 w-12 shrink-0" />
                  <span className="min-w-0 flex-1 truncate">{i.name}</span>
                  <span className="shrink-0 text-[13px] text-mute tabular-nums">
                    {i.wornDates.length}번
                  </span>
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-2 gap-2">
              <Button
                className="col-span-2"
                onClick={() => (
                  wearToday(open.itemIds, open.title),
                  setOpen(null)
                )}
              >
                오늘 이거 입기
              </Button>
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
            <p className="text-[15px]">{openLook.look.summary}</p>
            <ul className="divide-y divide-line">
              {openLook.pieces.map((p, i) => (
                <li key={i} className="flex items-center gap-3 py-2.5">
                  {p.item ? (
                    <ItemThumb item={p.item} className="h-12 w-12 shrink-0" />
                  ) : (
                    <div className="h-12 w-12 shrink-0 rounded-2xl border border-dashed border-line" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate">{p.piece.name}</p>
                    <p className="truncate text-[13px] text-mute">
                      {p.item
                        ? `내 옷: ${p.item.name}${p.quality === "similar" ? " (비슷한 옷)" : ""}`
                        : "옷장에 없음"}
                    </p>
                  </div>
                  {!p.item && (
                    <button
                      onClick={() => setShopFor({ query: p.piece.query, name: p.piece.name })}
                      className="flex min-h-10 shrink-0 items-center rounded-xl bg-panel px-3 text-[13px] font-semibold"
                    >
                      상품 보기
                    </button>
                  )}
                </li>
              ))}
            </ul>
            <div className="rounded-2xl bg-panel p-3">
              <p className="mb-1 text-[13px] font-semibold">입을 때 팁</p>
              <ul className="list-disc space-y-0.5 pl-5 text-[14px]">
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
              <p className="text-[14px] text-mute">
                없는 {openLook.total - openLook.owned}개를 채우면 이 룩을 내
                코디로 저장할 수 있어요.
                {costs.get(openLook.look.id) ? (
                  <>
                    {" "}무신사 상품 기준 <b className="text-ink tabular-nums">{costs.get(openLook.look.id)!.toLocaleString()}원</b>이면 돼요.
                  </>
                ) : null}
              </p>
            )}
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
            initial={building === "new" ? undefined : building}
            onSave={(t, ids) => saveOutfit(t, ids)}
          />
        )}
      </Sheet>
    </Page>
  );
}
