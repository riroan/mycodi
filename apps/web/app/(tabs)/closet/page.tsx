"use client";
import { useEffect, useMemo, useState } from "react";
import { LIFE_STAGE, replaceSoon, laundryList, resaleCandidates, seasonSwap, type Category, type Item } from "@mycodi/engine";
import { LaundryPanel } from "@/components/Laundry";
import { ResalePanel } from "@/components/Resale";
import { StainGuide } from "@/components/StainGuide";
import { reinsert, restoreById } from "@/lib/undo";
import { CareLabel } from "@/components/CareLabel";
import { ItemThumb } from "@/components/ItemThumb";
import { Button, Chip, Empty, Page, Sheet } from "@/components/ui";
import { useCloset, useOutfits, useProfile } from "@/lib/data";
import { useToast } from "@/components/Toast";
import { todayStr, uid } from "@/lib/store";
import { ItemDetail } from "./ItemDetail";
import { CAT_LABEL, ItemEditor, emptyDraft, type Draft } from "./ItemEditor";

type Filter = "all" | Category;
type Sort = "recent" | "worn" | "idle";

function SwapList({ swap, storedCount, onApply }: { swap: { toStore: Item[]; toBring: Item[] }; storedCount: number; onApply: (ids: string[], stored: boolean) => void }) {
  const [off, setOff] = useState<Set<string>>(new Set());
  const toggle = (id: string) =>
    setOff((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const section = (title: string, sub: string, items: Item[], stored: boolean, cta: string) => {
    if (!items.length) return null;
    const ids = items.map((i) => i.id).filter((id) => !off.has(id));
    return (
      <section className="mb-5">
        <h3 className="text-[1rem] font-bold">{title}</h3>
        <p className="mb-2 text-[0.8125rem] text-mute">{sub}</p>
        <ul className="grid grid-cols-4 gap-2 sm:grid-cols-5">
          {items.map((i) => {
            const on = !off.has(i.id);
            return (
              <li key={i.id} className="min-w-0">
                <button onClick={() => toggle(i.id)} aria-pressed={on} className="block w-full text-left">
                  <div className={`relative rounded-2xl transition ${on ? "ring-2 ring-ac" : "opacity-50"}`}>
                    <ItemThumb item={i} className="aspect-[4/5]" />
                    {on && <span className="absolute right-1 top-1 grid size-5 place-items-center rounded-full bg-ac text-[0.6875rem] font-bold text-onac">✓</span>}
                  </div>
                  <p className="mt-1 truncate text-[0.75rem]">{i.name}</p>
                </button>
              </li>
            );
          })}
        </ul>
        <Button className="mt-3 w-full" variant={stored ? "primary" : "accent"} disabled={!ids.length} onClick={() => onApply(ids, stored)}>
          {ids.length}벌 {cta}
        </Button>
      </section>
    );
  };
  return (
    <div>
      {section("넣어 둘 옷", "이번 달과 다음 달 기온엔 입을 일이 거의 없어요. 보관하면 추천에서 빠져요.", swap.toStore, true, "보관하기")}
      {section("꺼낼 옷", "보관해 둔 옷 중 다시 입을 때가 됐어요.", swap.toBring, false, "꺼내기")}
      {!swap.toStore.length && !swap.toBring.length && <p className="py-8 text-center text-mute">지금은 정리할 옷이 없어요.</p>}
      <p className="text-[0.75rem] text-mute">
        서울 평년 기온 기준이에요{storedCount ? ` · 지금 보관 중 ${storedCount}벌` : ""}. 여행 짐 싸기에서는 보관 중인 옷도 후보로 써요.
      </p>
    </div>
  );
}

export default function ClosetPage() {
  const [closet, setCloset, ready] = useCloset();
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("recent");
  const [editing, setEditing] = useState<Item | "new" | null>(null);
  const [aiOn, setAiOn] = useState(false);
  const [viewing, setViewing] = useState<Item | null>(null);
  const [swapOpen, setSwapOpen] = useState(false);
  const [washOpen, setWashOpen] = useState(false);
  const [sellOpen, setSellOpen] = useState(false);
  const [stainOpen, setStainOpen] = useState(false);
  const [labelOpen, setLabelOpen] = useState(false);
  const [profile] = useProfile();
  const [outfits] = useOutfits();
  const toast = useToast();
  const today = todayStr();

  // 검색(⌘K)에서 옷을 고르거나 "옷 추가하기"로 들어온 경우
  useEffect(() => {
    if (!ready) return;
    const open = (id: string | null) => {
      const it = id && closet.find((i) => i.id === id);
      if (it) setViewing(it);
    };
    const sp = new URLSearchParams(location.search);
    open(sp.get("item"));
    if (sp.get("add")) setEditing("new");
    if (sp.get("wash")) setWashOpen(true);
    if (sp.get("sell")) setSellOpen(true);
    if (sp.get("stain")) setStainOpen(true);
    if (sp.get("label")) setLabelOpen(true);
    // 검색(⌘K)은 같은 페이지에서 주소에 ?add=1 등을 붙이고 이벤트를 보낸다. 주소를 지워 두지 않으면
    // 옷 수가 바뀌어 이 effect가 다시 돌 때 같은 창이 또 열린다
    const clear = () => location.search && history.replaceState(null, "", "/closet");
    if (sp.size) clear();
    const on = (f: () => void) => () => (clear(), f());
    const onItem = (e: Event) => (clear(), open((e as CustomEvent<string>).detail));
    const onAdd = on(() => setEditing("new"));
    const onWash = on(() => setWashOpen(true));
    const onSell = on(() => setSellOpen(true));
    const onStain = on(() => setStainOpen(true));
    const onLabel = on(() => setLabelOpen(true));
    window.addEventListener("mycodi:label", onLabel);
    window.addEventListener("mycodi:stain", onStain);
    window.addEventListener("mycodi:wash", onWash);
    window.addEventListener("mycodi:sell", onSell);
    window.addEventListener("mycodi:item", onItem);
    window.addEventListener("mycodi:add-item", onAdd);
    return () => {
      window.removeEventListener("mycodi:item", onItem);
      window.removeEventListener("mycodi:wash", onWash);
      window.removeEventListener("mycodi:sell", onSell);
      window.removeEventListener("mycodi:stain", onStain);
      window.removeEventListener("mycodi:label", onLabel);
      window.removeEventListener("mycodi:add-item", onAdd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, closet.length]);

  useEffect(() => {
    fetch("/api/status")
      .then((r) => r.json())
      .then((s: { claude: boolean; claudeMock?: boolean }) => setAiOn(s.claude || !!s.claudeMock))
      .catch(() => undefined);
  }, []);

  const list = useMemo(() => {
    const l = closet.filter((i) => filter === "all" || i.category === filter);
    const last = (i: Item) => i.wornDates.reduce((a, b) => (a > b ? a : b), "");
    const sorted =
      sort === "worn"
        ? [...l].sort((a, b) => b.wornDates.length - a.wornDates.length)
        : sort === "idle"
          ? [...l].sort((a, b) => last(a).localeCompare(last(b)))
          : [...l].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    // 보관 중인 옷은 뒤로
    return sorted.sort((a, b) => Number(!!a.stored) - Number(!!b.stored));
  }, [closet, filter, sort]);
  const swap = useMemo(() => seasonSwap(closet, new Date().getMonth(), profile.coldSensitivity), [closet, profile.coldSensitivity]);
  const storedCount = closet.filter((i) => i.stored).length;
  const laundry = useMemo(() => laundryList(closet, today), [closet, today]);
  function setLaundry(ids: string[], washed: boolean) {
    const set = new Set(ids);
    const prev = closet.filter((i) => set.has(i.id));
    setCloset((c) => c.map((i) => (set.has(i.id) ? (washed ? { ...i, inLaundry: undefined, washedOn: today } : { ...i, inLaundry: true }) : i)));
    toast(washed ? `${ids.length}벌 옷장으로 돌려놨어요` : `${ids.length}벌 바구니에 넣었어요`, { label: "되돌리기", run: () => setCloset(restoreById(prev)) });
  }
  const resale = useMemo(() => resaleCandidates(closet, today), [closet, today]);
  const worn = useMemo(() => replaceSoon(closet, today), [closet, today]);
  const [lifeOpen, setLifeOpen] = useState(false);
  function sold(id: string) {
    const idx = closet.findIndex((i) => i.id === id);
    const it = closet[idx];
    setCloset((c) => c.filter((i) => i.id !== id));
    toast(`${it?.name ?? "옷"} 정리했어요`, it ? { label: "되돌리기", run: () => setCloset(reinsert(it, idx)) } : undefined);
  }
  function setStored(ids: string[], stored: boolean) {
    const set = new Set(ids);
    const prev = closet.filter((i) => set.has(i.id));
    setCloset((c) => c.map((i) => (set.has(i.id) ? { ...i, stored: stored || undefined } : i)));
    toast(stored ? `${ids.length}벌 보관했어요` : `${ids.length}벌 꺼냈어요`, { label: "되돌리기", run: () => setCloset(restoreById(prev)) });
  }

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: closet.length };
    for (const i of closet) c[i.category] = (c[i.category] ?? 0) + 1;
    return c;
  }, [closet]);

  function save(d: Draft) {
    if (editing === "new") {
      setCloset((prev) => [{ ...d, id: uid(), wornDates: [], createdAt: new Date().toISOString() }, ...prev]);
    } else if (editing) {
      const id = editing.id;
      // 편집기는 이름·색·종류 같은 정보만 고친다. 빨래·보관·착용 기록은 지금 값을 지킨다
      // (편집기를 연 뒤 '빨래 끝'·'보관'을 눌렀어도 옛 값으로 되돌아가지 않게)
      setCloset((prev) => prev.map((i) => (i.id === id ? { ...i, ...d, inLaundry: i.inLaundry, washedOn: i.washedOn, stored: i.stored, wornDates: i.wornDates, createdAt: i.createdAt } : i)));
    }
    setEditing(null);
  }

  function remove() {
    if (editing && editing !== "new") {
      const id = editing.id;
      const idx = closet.findIndex((i) => i.id === id);
      const it = closet[idx];
      setCloset((prev) => prev.filter((i) => i.id !== id));
      // 저장한 코디에 이 옷이 들어 있었으면 같이 알린다 (그 코디엔 빈칸이 생긴다)
      const used = outfits.filter((o) => o.itemIds.includes(id)).length;
      if (it)
        toast(`${it.name} 삭제했어요${used ? ` · 내 코디 ${used}개에서 빠져요` : ""}`, {
          label: "되돌리기",
          run: () => setCloset(reinsert(it, Math.max(0, idx))),
        });
    }
    setEditing(null);
  }

  return (
    <Page
      title="옷장"
      right={
        <button onClick={() => setEditing("new")} className="flex min-h-11 items-center rounded-full bg-ink px-4 text-sm font-semibold text-bg">
          + 옷 추가
        </button>
      }
    >
      <div className="no-scrollbar -mx-4 mb-2 flex gap-2 overflow-x-auto px-4">
        {(["all", "outer", "top", "bottom", "shoes"] as Filter[]).map((f) => (
          <Chip key={f} on={filter === f} onClick={() => setFilter(f)}>
            {f === "all" ? "전체" : CAT_LABEL[f]} <span className="opacity-60 tabular-nums">{counts[f] ?? 0}</span>
          </Chip>
        ))}
      </div>
      {(swap.toStore.length > 0 || swap.toBring.length > 0) && (
        <button onClick={() => setSwapOpen(true)} className="lift mb-3 flex w-full items-center gap-3 rounded-2xl bg-acbg px-4 py-3 text-left lg:max-w-xl">
          <span className="min-w-0 flex-1">
            <span className="block text-[0.9375rem] font-semibold">{new Date().getMonth() + 1}월 계절 정리</span>
            <span className="block text-[0.8125rem] text-mute">
              {[swap.toStore.length && `넣어 둘 옷 ${swap.toStore.length}벌`, swap.toBring.length && `꺼낼 옷 ${swap.toBring.length}벌`].filter(Boolean).join(" · ")}
            </span>
          </span>
          <span className="text-[0.8125rem] font-semibold text-ac">보기 →</span>
        </button>
      )}
      {(laundry.due.length > 0 || laundry.basket.length > 0) && (
        <button onClick={() => setWashOpen(true)} className="lift mb-3 flex w-full items-center gap-3 rounded-2xl bg-panel px-4 py-3 text-left lg:max-w-xl">
          <span className="min-w-0 flex-1">
            <span className="block text-[0.9375rem] font-semibold">빨래</span>
            <span className="block text-[0.8125rem] text-mute">
              {[laundry.due.length && `빨 때 된 옷 ${laundry.due.length}벌`, laundry.basket.length && `바구니에 ${laundry.basket.length}벌`].filter(Boolean).join(" · ")}
            </span>
          </span>
          <span className="text-[0.8125rem] font-semibold text-ac">보기 →</span>
        </button>
      )}
      {resale.length > 0 && (
        <button onClick={() => setSellOpen(true)} className="lift mb-3 flex w-full items-center gap-3 rounded-2xl bg-panel px-4 py-3 text-left lg:max-w-xl">
          <span className="min-w-0 flex-1">
            <span className="block text-[0.9375rem] font-semibold">정리 후보 {resale.length}벌</span>
            <span className="block text-[0.8125rem] text-mute tabular-nums">오래 안 입은 옷</span>
          </span>
          <span className="text-[0.8125rem] font-semibold text-ac">보기 →</span>
        </button>
      )}
      {worn.length > 0 && (
        <button onClick={() => setLifeOpen(true)} className="lift mb-3 flex w-full items-center gap-3 rounded-2xl bg-panel px-4 py-3 text-left lg:max-w-xl">
          <span className="min-w-0 flex-1">
            <span className="block text-[0.9375rem] font-semibold">곧 바꿀 옷 {worn.length}벌</span>
            <span className="block truncate text-[0.8125rem] text-mute">많이 입어 수명이 다 돼 가요 · {worn[0]!.item.name}</span>
          </span>
          <span className="text-[0.8125rem] font-semibold text-ac">보기 →</span>
        </button>
      )}
      <div className="mb-3 flex gap-3 text-[0.8125rem]">
        {(
          [
            ["recent", "최근 등록"],
            ["worn", "많이 입은"],
            ["idle", "안 입은 지 오래된"],
          ] as [Sort, string][]
        ).map(([s, label]) => (
          <button key={s} onClick={() => setSort(s)} className={`min-h-9 ${sort === s ? "font-semibold text-ink underline underline-offset-4" : "text-mute"}`}>
            {label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        closet.length === 0 ? (
          <Empty
            title="옷장이 비어 있어요"
            body="자주 입는 옷부터 5~6벌만 등록해도 오늘의 코디를 추천받을 수 있어요. 아우터·상의·하의·신발을 하나씩 넣어 보세요."
            action={
              <>
                <Button onClick={() => setEditing("new")}>첫 옷 등록하기</Button>
              </>
            }
          />
        ) : (
          <p className="py-16 text-center text-mute">이 종류에 등록한 옷이 없어요.</p>
        )
      ) : (
        <ul className="grid grid-cols-3 gap-x-2 gap-y-3 sm:grid-cols-4 lg:gap-x-4 lg:gap-y-5 xl:grid-cols-5 2xl:grid-cols-6">
          {list.map((i) => {
            const n = i.wornDates.length;
            const wornToday = i.wornDates.includes(today);
            const cpw = i.source?.price && n > 0 ? Math.round(i.source.price / n) : undefined;
            return (
              <li key={i.id} className="min-w-0">
                <button onClick={() => setViewing(i)} className="lift block w-full text-left">
                  <div className="relative">
                    <ItemThumb item={i} className="aspect-[4/5]" />
                    {wornToday && <span className="absolute left-1.5 top-1.5 rounded-full bg-ac px-2 py-0.5 text-[0.6875rem] font-semibold text-onac">오늘</span>}
                    {i.inLaundry && !i.stored && (
                      <span className="absolute bottom-1.5 left-1.5 rounded-full bg-card/90 px-2 py-0.5 text-[0.6875rem] font-semibold">빨래 중</span>
                    )}
                    {i.stored && (
                      <>
                        <span className="absolute inset-0 rounded-[inherit] bg-bg/50" aria-hidden />
                        <span className="absolute left-1.5 top-1.5 rounded-full bg-ink/80 px-2 py-0.5 text-[0.6875rem] font-semibold text-bg">보관 중</span>
                      </>
                    )}
                  </div>
                  <p className="mt-1 truncate text-[0.8125rem] font-medium">{i.name}</p>
                  <p className="truncate text-[0.75rem] text-mute tabular-nums">
                    {n > 0 ? `${n}번 입음` : "아직 안 입음"}
                    {cpw ? ` · 회당 ${cpw.toLocaleString()}원` : ""}
                  </p>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <Sheet open={viewing !== null} onClose={() => setViewing(null)} title="옷 정보">
        {viewing && (
          <ItemDetail
            item={closet.find((i) => i.id === viewing.id) ?? viewing}
            onEdit={() => {
              setEditing(closet.find((i) => i.id === viewing.id) ?? viewing);
              setViewing(null);
            }}
            onToggleStored={(it) => setStored([it.id], !it.stored)}
            onLaundry={(it, washed) => setLaundry([it.id], washed)}
          />
        )}
      </Sheet>

      <Sheet open={washOpen} onClose={() => setWashOpen(false)} title="빨래">
        <LaundryPanel list={laundry} onBasket={(ids) => setLaundry(ids, false)} onWashed={(ids) => setLaundry(ids, true)} />
      </Sheet>

      <Sheet open={labelOpen} onClose={() => setLabelOpen(false)} title="세탁 기호 읽기">
        <CareLabel />
      </Sheet>

      <Sheet open={stainOpen} onClose={() => setStainOpen(false)} title="얼룩 응급처치">
        <StainGuide />
      </Sheet>

      <Sheet open={lifeOpen} onClose={() => setLifeOpen(false)} title="곧 바꿀 옷">
        <ul className="space-y-2">
          {worn.map(({ item, life }) => (
            <li key={item.id}>
              <button
                onClick={() => {
                  setLifeOpen(false);
                  setViewing(item);
                }}
                className="w-full rounded-2xl bg-panel p-3 text-left hover:bg-line/60"
              >
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-[0.875rem] font-semibold">{item.name}</span>
                  <span className={`shrink-0 text-[0.75rem] font-semibold ${life.stage === "replace" ? "text-warn" : "text-mute"}`}>{LIFE_STAGE[life.stage]}</span>
                </span>
                <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
                  <span className={`block h-full rounded-full ${life.stage === "replace" ? "bg-warn" : "bg-ac"}`} style={{ width: `${Math.min(100, life.used * 100)}%` }} />
                </span>
                <span className="mt-1 block text-[0.75rem] text-mute tabular-nums">
                  {life.wears}번 입음 / 평균 {life.expected}번{life.endMonth ? ` · 지금 속도면 ${Number(life.endMonth.slice(0, 4))}년 ${Number(life.endMonth.slice(5))}월쯤` : ""}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Sheet>

      <Sheet open={sellOpen} onClose={() => setSellOpen(false)} title="안 입는 옷 정리">
        <ResalePanel cands={resale} onSold={sold} />
      </Sheet>

      <Sheet open={swapOpen} onClose={() => setSwapOpen(false)} title={`${new Date().getMonth() + 1}월 계절 정리`}>
        <SwapList swap={swap} storedCount={storedCount} onApply={(ids, stored) => setStored(ids, stored)} />
      </Sheet>

      <Sheet open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? "옷 추가" : "옷 수정"}>
        {editing !== null && (
          <ItemEditor
            key={editing === "new" ? "new" : editing.id}
            initial={editing === "new" ? emptyDraft() : editing}
            aiOn={aiOn}
            onSave={save}
            onDelete={editing === "new" ? undefined : remove}
          />
        )}
      </Sheet>
    </Page>
  );
}
