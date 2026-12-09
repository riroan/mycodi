"use client";
import { useEffect, useMemo, useState } from "react";
import { findGaps, type Gap } from "@mycodi/engine";
import { Garment } from "@/components/Garment";
import { Button, Card, Page } from "@/components/ui";
import { useCloset, useProfile, useWishlist } from "@/lib/data";
import { uid } from "@/lib/store";

interface Product {
  id: string;
  name: string;
  brand?: string;
  price?: number;
  image?: string;
  url: string;
}
interface SearchResult {
  mode: "mcp" | "link";
  searchUrl: string;
  products: Product[];
  error?: string;
}

function GapCard({ gap, wished, onWish, onOwned }: { gap: Gap; wished: boolean; onWish: () => void; onOwned: () => void }) {
  const e = gap.essential;
  const [res, setRes] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function search() {
    setLoading(true);
    try {
      const r = await fetch(`/api/musinsa/search?q=${encodeURIComponent(e.query)}`);
      setRes(await r.json());
    } catch {
      setRes({ mode: "link", searchUrl: `https://www.musinsa.com/search/goods?keyword=${encodeURIComponent(e.query)}`, products: [], error: "연결 실패" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <div className="flex gap-3">
        <div className="h-20 w-20 shrink-0 rounded-2xl bg-panel p-2">
          <Garment category={e.category} sub={e.sub} colors={[e.color]} className="h-full w-full" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-[17px] font-bold">{e.name}</h2>
          <p className="mt-0.5 text-[14px]">
            {gap.unblocks > 0 ? (
              <>
                지금은 코디가 안 나오는 날씨·자리 <b className="text-ac">{gap.unblocks}곳</b>을 해결
              </>
            ) : (
              <>
                새 조합 <b className="text-ac tabular-nums">+{gap.combosAdded}</b>
              </>
            )}
          </p>
          <p className="mt-0.5 truncate text-[13px] text-mute">검색어: {e.query}</p>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <Button variant="primary" className="flex-1" onClick={search} disabled={loading}>
          {loading ? "찾는 중…" : "무신사에서 찾기"}
        </Button>
        <Button variant="ghost" onClick={onWish} aria-pressed={wished}>
          {wished ? "찜 해제" : "찜"}
        </Button>
        <Button variant="ghost" onClick={onOwned}>
          이미 있음
        </Button>
      </div>
      {res && (
        <div className="mt-3">
          {res.products.length > 0 ? (
            <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4">
              {res.products.map((p) => (
                <li key={p.id} className="w-36 shrink-0 snap-start">
                  <a href={p.url} target="_blank" rel="noreferrer" className="block">
                    <div className="aspect-[4/5] overflow-hidden rounded-xl bg-panel">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {p.image && <img src={p.image} alt="" className="h-full w-full object-cover" loading="lazy" />}
                    </div>
                    {p.brand && <p className="mt-1 truncate text-[12px] font-semibold">{p.brand}</p>}
                    <p className="line-clamp-2 text-[12px] leading-snug">{p.name}</p>
                    {p.price && <p className="text-[13px] font-semibold tabular-nums">{p.price.toLocaleString()}원</p>}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[13px] text-mute">
              {res.error ? `무신사 MCP 연결 실패: ${res.error}. ` : "무신사 MCP가 연결되지 않아 상품 목록 대신 검색 결과로 이동합니다. "}
            </p>
          )}
          <a href={res.searchUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-11 items-center text-[14px] font-semibold text-ac">
            무신사 검색 결과 전체 보기 →
          </a>
        </div>
      )}
    </Card>
  );
}

export default function ShopPage() {
  const [closet, setCloset, ready] = useCloset();
  const [profile] = useProfile();
  const [wish, setWish] = useWishlist();
  const gaps = useMemo(() => (ready ? findGaps(closet, profile, 6) : []), [closet, profile, ready]);
  const [mcp, setMcp] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/status")
      .then((r) => r.json())
      .then((s: { musinsaMcp: boolean }) => setMcp(s.musinsaMcp))
      .catch(() => setMcp(false));
  }, []);

  function markOwned(g: Gap) {
    const e = g.essential;
    setCloset((prev) => [
      { id: uid(), name: e.name.replace(/^\S+\s/, ""), category: e.category, sub: e.sub, colors: [e.color], warmth: e.warmth, formality: e.formality, wornDates: [], createdAt: new Date().toISOString() },
      ...prev,
    ]);
  }

  return (
    <Page title="쇼핑">
      <p className="mb-3 text-[15px] text-mute">
        옷장에 없는 기본템 중에서, 하나만 더하면 코디가 가장 많이 늘어나는 순서입니다.{mcp === false && " 무신사 MCP가 연결되면 상품을 바로 보여 줍니다."}
      </p>
      {!ready ? null : gaps.length === 0 ? (
        <Card>
          <p>지금 옷장은 기본템이 잘 갖춰져 있습니다.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {gaps.map((g) => (
            <GapCard
              key={g.essential.key}
              gap={g}
              wished={wish.includes(g.essential.key)}
              onWish={() => setWish((w) => (w.includes(g.essential.key) ? w.filter((k) => k !== g.essential.key) : [...w, g.essential.key]))}
              onOwned={() => markOwned(g)}
            />
          ))}
        </div>
      )}
    </Page>
  );
}
