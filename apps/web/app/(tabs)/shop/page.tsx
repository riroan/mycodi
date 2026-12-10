"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { findGaps, type Category, type Gap } from "@mycodi/engine";
import { Garment } from "@/components/Garment";
import { ProductCard, ProductDetail, won } from "@/components/Product";
import { Button, Card, Chip, Empty, Page, Seg, Sheet, inputCls } from "@/components/ui";
import { useCloset, useProfile, useWishProducts } from "@/lib/data";
import type { Product, SearchResult } from "@/lib/shop-types";
import { uid } from "@/lib/store";

type Tab = "pick" | "browse" | "wish";

async function search(q: string, cat?: Category): Promise<SearchResult> {
  const sp = new URLSearchParams();
  if (q) sp.set("q", q);
  if (cat) sp.set("cat", cat);
  const r = await fetch(`/api/musinsa/search?${sp}`);
  return r.json();
}

function MockBadge() {
  return <span className="rounded-full bg-panel px-2 py-0.5 text-[11px] font-semibold text-mute">예시 상품</span>;
}

function GapCard({ gap, rank, onOwned, onOpen, wishIds }: { gap: Gap; rank: number; onOwned: () => void; onOpen: (p: Product, mock: boolean) => void; wishIds: Set<string> }) {
  const e = gap.essential;
  const [res, setRes] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      setRes(await search(e.query));
    } catch {
      setRes({ mode: "link", query: e.query, searchUrl: `https://www.musinsa.com/search/goods?keyword=${encodeURIComponent(e.query)}`, products: [], error: "연결 실패" });
    } finally {
      setLoading(false);
    }
  }

  const cheapest = res?.products.reduce<number | undefined>((m, p) => {
    const v = p.salePrice ?? p.price;
    return v && (!m || v < m) ? v : m;
  }, undefined);

  return (
    <Card className="flex flex-col">
      <div className="relative aspect-[4/3] rounded-2xl bg-panel">
        <Garment category={e.category} sub={e.sub} colors={[e.color]} className="absolute inset-0 h-full w-full p-[13%]" />
        <span className="absolute left-3 top-3 rounded-full bg-bg px-2.5 py-1 text-[12px] font-bold tabular-nums">{rank}순위</span>
      </div>
      <h2 className="mt-3 text-[18px] font-bold">{e.name}</h2>
      <p className="mt-0.5 text-[14px]">
        {gap.unblocks > 0 ? (
          <>
            지금은 코디가 안 나오는 날씨·자리 <b className="text-ac">{gap.unblocks}곳</b>을 해결
          </>
        ) : (
          <>
            더하면 새 조합 <b className="text-ac tabular-nums">+{gap.combosAdded}</b>
          </>
        )}
      </p>
      {cheapest ? <p className="mt-0.5 text-[13px] text-mute">{won(cheapest)}부터</p> : <p className="mt-0.5 truncate text-[13px] text-mute">검색어: {e.query}</p>}

      {res && res.products.length > 0 && (
        <ul className="no-scrollbar -mx-4 mt-3 flex snap-x scroll-px-4 gap-2.5 overflow-x-auto px-4 lg:-mx-5 lg:scroll-px-5 lg:px-5">
          {res.products.slice(0, 8).map((p) => (
            <li key={p.id} className="w-[30%] min-w-28 shrink-0 snap-start">
              <ProductCard p={p} wished={wishIds.has(p.id)} onOpen={() => onOpen(p, res.mode === "mock")} />
            </li>
          ))}
        </ul>
      )}
      {res && res.products.length === 0 && (
        <p className="mt-3 text-[13px] text-mute">
          {res.error ? `무신사 연결 실패: ${res.error}. ` : "상품 목록을 불러올 수 없어 검색 결과로 이동합니다. "}
          <a href={res.searchUrl} target="_blank" rel="noreferrer" className="font-semibold text-ac">
            무신사 검색 →
          </a>
        </p>
      )}

      <div className="mt-auto flex gap-2 pt-3">
        {!res ? (
          <Button variant="primary" className="flex-1" onClick={load} disabled={loading}>
            {loading ? "찾는 중…" : "상품 보기"}
          </Button>
        ) : (
          <a href={res.searchUrl} target="_blank" rel="noreferrer" className="flex min-h-12 flex-1 items-center justify-center rounded-2xl bg-panel text-[15px] font-semibold">
            무신사에서 더 보기
          </a>
        )}
        <Button variant="ghost" onClick={onOwned}>
          있어요
        </Button>
      </div>
    </Card>
  );
}

const CATS: { v: Category | "all"; label: string }[] = [
  { v: "all", label: "전체" },
  { v: "outer", label: "아우터" },
  { v: "top", label: "상의" },
  { v: "bottom", label: "하의" },
  { v: "shoes", label: "신발" },
];
const SUGGEST = ["코트", "니트", "슬랙스", "로퍼", "데님", "셔츠", "패딩", "스니커즈"];

function Browse({ onOpen, wishIds }: { onOpen: (p: Product, mock: boolean) => void; wishIds: Set<string> }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Category | "all">("outer");
  const [res, setRes] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const seq = useRef(0);

  useEffect(() => {
    const id = ++seq.current;
    const t = setTimeout(
      () => {
        if (!q.trim() && cat === "all") return setRes(null);
        setLoading(true);
        search(q.trim(), cat === "all" ? undefined : cat)
          .then((r) => id === seq.current && setRes(r))
          .catch(() => undefined)
          .finally(() => id === seq.current && setLoading(false));
      },
      q ? 250 : 0,
    );
    return () => clearTimeout(t);
  }, [q, cat]);

  return (
    <>
      <div className="mb-3 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative lg:w-96">
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-mute" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4 4" />
          </svg>
          <input className={`${inputCls} pl-10`} value={q} onChange={(e) => setQ(e.target.value)} placeholder="예: 네이비 니트, 브라운 로퍼" inputMode="search" enterKeyHint="search" aria-label="상품 검색" />
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0">
          {CATS.map((c) => (
            <Chip key={c.v} on={cat === c.v} onClick={() => setCat(c.v)}>
              {c.label}
            </Chip>
          ))}
        </div>
      </div>
      {!q && (
        <div className="mb-4 flex flex-wrap gap-1.5">
          {SUGGEST.map((s) => (
            <button key={s} onClick={() => setQ(s)} className="min-h-8 rounded-full border border-line px-3 text-[13px] text-mute hover:bg-panel">
              #{s}
            </button>
          ))}
        </div>
      )}
      {res?.mode === "mock" && (
        <p className="mb-3 flex items-center gap-2 text-[12px] text-mute">
          <MockBadge /> 무신사 MCP 연결 전이라 가상의 상품을 보여 줘요.
        </p>
      )}
      {loading && !res ? (
        <ul className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 8 }, (_, i) => (
            <li key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-panel" />
          ))}
        </ul>
      ) : res && res.products.length > 0 ? (
        <ul className={`grid grid-cols-2 gap-x-3 gap-y-5 transition-opacity sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 ${loading ? "opacity-60" : ""}`}>
          {res.products.map((p) => (
            <li key={p.id} className="min-w-0">
              <ProductCard p={p} wished={wishIds.has(p.id)} onOpen={() => onOpen(p, res.mode === "mock")} />
            </li>
          ))}
        </ul>
      ) : res ? (
        <Empty
          title="맞는 상품이 없어요"
          body="다른 말로 검색해 보세요."
          action={
            <a href={res.searchUrl} target="_blank" rel="noreferrer" className="flex min-h-11 items-center rounded-2xl bg-ink px-4 text-[14px] font-semibold text-bg">
              무신사에서 검색
            </a>
          }
        />
      ) : null}
    </>
  );
}

export default function ShopPage() {
  const [closet, setCloset, ready] = useCloset();
  const [profile] = useProfile();
  const [wish] = useWishProducts();
  const [tab, setTab] = useState<Tab>("pick");
  const [open, setOpen] = useState<{ p: Product; mock: boolean } | null>(null);
  const gaps = useMemo(() => (ready ? findGaps(closet, profile, 6) : []), [closet, profile, ready]);
  const wishIds = useMemo(() => new Set(wish.map((w) => w.id)), [wish]);
  const wishTotal = wish.reduce((s, p) => s + (p.salePrice ?? p.price ?? 0), 0);

  function markOwned(g: Gap) {
    const e = g.essential;
    setCloset((prev) => [
      { id: uid(), name: e.name.replace(/^\S+\s/, ""), category: e.category, sub: e.sub, colors: [e.color], warmth: e.warmth, formality: e.formality, wornDates: [], createdAt: new Date().toISOString() },
      ...prev,
    ]);
  }

  const openP = (p: Product, mock: boolean) => setOpen({ p, mock });

  return (
    <Page
      title="쇼핑"
      sub={
        <div className="lg:max-w-md">
          <Seg
            value={tab}
            onChange={setTab}
            options={[
              { v: "pick", label: "나에게 필요한" },
              { v: "browse", label: "둘러보기" },
              { v: "wish", label: `찜 ${wish.length}` },
            ]}
          />
        </div>
      }
    >
      {tab === "pick" && (
        <>
          <p className="mb-3 text-[14px] text-mute">옷장에 없는 기본템 중, 하나만 더하면 코디가 가장 많이 늘어나는 순서예요.</p>
          {!ready ? null : gaps.length === 0 ? (
            <Card>
              <p>지금 옷장은 기본템이 잘 갖춰져 있어요. 둘러보기에서 취향대로 골라 보세요.</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:gap-5 xl:grid-cols-3">
              {gaps.map((g, i) => (
                <GapCard key={g.essential.key} gap={g} rank={i + 1} onOwned={() => markOwned(g)} onOpen={openP} wishIds={wishIds} />
              ))}
            </div>
          )}
        </>
      )}

      {tab === "browse" && <Browse onOpen={openP} wishIds={wishIds} />}

      {tab === "wish" &&
        (wish.length === 0 ? (
          <Empty title="찜한 상품이 없어요" body="상품을 눌러 ♡ 찜을 누르면 여기 모여요. 가격과 내 옷장과의 궁합을 나중에 다시 볼 수 있어요." action={<Button onClick={() => setTab("browse")}>둘러보기</Button>} />
        ) : (
          <>
            <Card className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-[13px] text-mute">찜한 {wish.length}개 모두 사면</p>
                <p className="text-[22px] font-bold tabular-nums">{won(wishTotal)}</p>
              </div>
              <p className="max-w-[12rem] text-right text-[12px] text-mute">상품을 눌러 내 옷장과 맞춰 보고, 산 옷은 바로 옷장에 넣을 수 있어요.</p>
            </Card>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {wish.map((p) => (
                <li key={p.id} className="min-w-0">
                  <ProductCard p={p} wished onOpen={() => openP(p, !!p.catalog)} />
                </li>
              ))}
            </ul>
          </>
        ))}

      <Sheet wide open={open !== null} onClose={() => setOpen(null)} title="상품 정보">
        {open && <ProductDetail key={open.p.id} p={open.p} mock={open.mock} onAdded={() => setOpen(null)} />}
      </Sheet>
    </Page>
  );
}

