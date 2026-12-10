"use client";
import { useEffect, useMemo, useState } from "react";
import { sampleCloset, type Category, type Item } from "@mycodi/engine";
import { ItemThumb } from "@/components/ItemThumb";
import { Button, Chip, Empty, Page, Sheet } from "@/components/ui";
import { useCloset } from "@/lib/data";
import { todayStr, uid } from "@/lib/store";
import { ItemDetail } from "./ItemDetail";
import { CAT_LABEL, ItemEditor, emptyDraft, type Draft } from "./ItemEditor";

type Filter = "all" | Category;
type Sort = "recent" | "worn" | "idle";

export default function ClosetPage() {
  const [closet, setCloset, ready] = useCloset();
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("recent");
  const [editing, setEditing] = useState<Item | "new" | null>(null);
  const [aiOn, setAiOn] = useState(false);
  const [viewing, setViewing] = useState<Item | null>(null);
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
    if (sp.size) history.replaceState(null, "", "/closet");
    const onItem = (e: Event) => open((e as CustomEvent<string>).detail);
    const onAdd = () => setEditing("new");
    window.addEventListener("mycodi:item", onItem);
    window.addEventListener("mycodi:add-item", onAdd);
    return () => {
      window.removeEventListener("mycodi:item", onItem);
      window.removeEventListener("mycodi:add-item", onAdd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, closet.length]);

  useEffect(() => {
    fetch("/api/status")
      .then((r) => r.json())
      .then((s: { claude: boolean }) => setAiOn(s.claude))
      .catch(() => undefined);
  }, []);

  const list = useMemo(() => {
    const l = closet.filter((i) => filter === "all" || i.category === filter);
    const last = (i: Item) => i.wornDates.reduce((a, b) => (a > b ? a : b), "");
    if (sort === "worn") return [...l].sort((a, b) => b.wornDates.length - a.wornDates.length);
    if (sort === "idle") return [...l].sort((a, b) => last(a).localeCompare(last(b)));
    return [...l].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [closet, filter, sort]);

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
      setCloset((prev) => prev.map((i) => (i.id === id ? { ...i, ...d } : i)));
    }
    setEditing(null);
  }

  function remove() {
    if (editing && editing !== "new") {
      const id = editing.id;
      setCloset((prev) => prev.filter((i) => i.id !== id));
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
      <div className="mb-3 flex gap-3 text-[13px]">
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
                <Button variant="ghost" onClick={() => setCloset(sampleCloset(today))}>
                  예시 옷 넣어 보기
                </Button>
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
                    {wornToday && <span className="absolute left-1.5 top-1.5 rounded-full bg-ac px-2 py-0.5 text-[11px] font-semibold text-white">오늘</span>}
                  </div>
                  <p className="mt-1 truncate text-[13px] font-medium">{i.name}</p>
                  <p className="truncate text-[12px] text-mute tabular-nums">
                    {n > 0 ? `${n}번 입음` : "아직 안 입음"}
                    {cpw ? ` · 회당 ${cpw.toLocaleString()}원` : ""}
                  </p>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {closet.some((i) => i.id.startsWith("s-")) && (
        <p className="mt-6 text-[12px] text-mute">처음 보이는 옷들은 예시입니다. 눌러서 지우거나 내 옷으로 바꿔 주세요. 한 번에 지우려면 내 정보 → 예시 옷 지우기.</p>
      )}

      <Sheet open={viewing !== null} onClose={() => setViewing(null)} title="옷 정보">
        {viewing && (
          <ItemDetail
            item={closet.find((i) => i.id === viewing.id) ?? viewing}
            onEdit={() => {
              setEditing(viewing);
              setViewing(null);
            }}
          />
        )}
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
