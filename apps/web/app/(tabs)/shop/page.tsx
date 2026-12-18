"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { CATALOG, STEP_LABEL, TPO_LABEL, beautyFor, beautyToSkinProduct, budgetPlan, skinPlan, type Step, findGaps, impactAgainst, outfitItems, previewWith, productToItem, type BudgetPick, type Category, TONE_INFO, toneFit, type Gap, type Item, type Profile } from "@mycodi/engine";
import { Garment } from "@/components/Garment";
import { OutfitBoard, itemToPiece } from "@/components/OutfitBoard";
import { ProductCard, ProductDetail, discountOf, won } from "@/components/Product";
import { Button, Card, Chip, Empty, Page, Seg, Sheet, inputCls } from "@/components/ui";
import { useCloset, usePriceLog, useProfile, useRecentProducts, useSkinProducts, useSkinType, useWishProducts, useOrders } from "@/lib/data";
import { insightFor, priceDrop } from "@/lib/price";
import { BeautyList } from "@/components/Beauty";
import { OrdersPanel, isOpenOrder } from "@/components/Orders";
import { BudgetBar } from "@/components/BudgetBar";
import { STAGE_LABEL, deliveryStatus } from "@mycodi/engine";
import { searchProducts } from "@/lib/shop-client";
import { catalogToProduct, type Product, type SearchResult } from "@/lib/shop-types";
import { useToast } from "@/components/Toast";
import { todayStr, uid } from "@/lib/store";

type Tab = "pick" | "browse" | "wish";

const search = (q: string, cat?: Category) => searchProducts(q, cat);

const CAT_KO: Record<string, string> = { outer: "아우터", top: "상의", bottom: "하의", shoes: "신발" };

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
        <span className="absolute left-3 top-3 rounded-full bg-bg px-2.5 py-1 text-[0.75rem] font-bold tabular-nums">{rank}순위</span>
      </div>
      <h2 className="mt-3 text-[1.125rem] font-bold">{e.name}</h2>
      <p className="mt-0.5 text-[0.875rem]">
        {gap.starter ? (
          <>
            옷장에 <b className="text-ac">{CAT_KO[e.category]}</b>{e.category === "shoes" ? "이" : "가"} 없어요 · 가장 무난한 첫 {CAT_KO[e.category]}
          </>
        ) : gap.unblocks > 0 ? (
          <>
            지금은 코디가 안 나오는 날씨·자리 <b className="text-ac">{gap.unblocks}곳</b>을 해결
          </>
        ) : (
          <>
            더하면 새 조합 <b className="text-ac tabular-nums">+{gap.combosAdded}</b>
          </>
        )}
      </p>
      {cheapest ? <p className="mt-0.5 text-[0.8125rem] text-mute">{won(cheapest)}부터</p> : <p className="mt-0.5 truncate text-[0.8125rem] text-mute">검색어: {e.query}</p>}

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
        <p className="mt-3 text-[0.8125rem] text-mute">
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
          <a href={res.searchUrl} target="_blank" rel="noreferrer" className="flex min-h-12 flex-1 items-center justify-center rounded-2xl bg-panel text-[0.9375rem] font-semibold">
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

const BUDGETS = [100000, 200000, 300000, 500000];

function BudgetCard({ closet, profile, onOpen, wishIds }: { closet: Item[]; profile: Profile; onOpen: (p: Product, mock: boolean) => void; wishIds: Set<string> }) {
  const [budget, setBudget] = useState(200000);
  const [plan, setPlan] = useState<{ budget: number; picks: BudgetPick[]; spent: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [wish, setWish] = useWishProducts();
  const toast = useToast();

  function run(b: number) {
    setBudget(b);
    setBusy(true);
    // 계산이 0.5초쯤 걸려서, 버튼 상태를 먼저 그린 뒤 돌린다
    setTimeout(() => {
      setPlan({ budget: b, ...budgetPlan(closet, profile, b) });
      setBusy(false);
    }, 30);
  }

  const total = plan?.picks.reduce((s, x) => s + x.combosAdded, 0) ?? 0;
  const products = plan?.picks.map((x) => catalogToProduct(x.product)) ?? [];

  return (
    <Card className="mb-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-[1.125rem] font-bold">예산으로 옷장 채우기</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {BUDGETS.map((b) => (
            <Chip key={b} on={plan?.budget === b || (!plan && busy && budget === b)} onClick={() => run(b)}>
              {b / 10000}만원
            </Chip>
          ))}
        </div>
      </div>
      {busy && <p className="mt-4 animate-pulse text-[0.875rem] text-mute">{budget / 10000}만원으로 고르는 중…</p>}
      {!busy && plan && (plan.picks.length === 0 ? (
        <p className="mt-4 text-[0.875rem] text-mute">이 예산으로는 코디를 늘려 줄 상품을 찾지 못했어요.</p>
      ) : (
        <div className="mt-4">
          <ul className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-4">
            {plan.picks.map((x, i) => (
              <li key={x.product.id} className="min-w-0">
                <ProductCard p={products[i]!} wished={wishIds.has(x.product.id)} onOpen={() => onOpen(products[i]!, true)} />
                <p className="mt-0.5 text-[0.75rem] font-semibold text-ac tabular-nums">조합 +{x.combosAdded}{x.unblocks > 0 ? ` · ${x.unblocks}곳 해결` : ""}</p>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-col gap-3 rounded-2xl bg-panel p-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[0.875rem]">
              <b className="tabular-nums">{won(plan.spent)}</b>
              <span className="text-mute"> / {won(plan.budget)}</span> 으로 새 조합 <b className="text-ac tabular-nums">+{total.toLocaleString()}</b>
            </p>
            <Button
              variant="ghost"
              className="bg-bg"
              onClick={() => {
                const fresh = products.filter((p) => !wish.some((x) => x.id === p.id));
                setWish((w) => [...products.filter((p) => !w.some((x) => x.id === p.id)), ...w]);
                toast(fresh.length ? `${fresh.length}개를 찜했어요` : "이미 모두 찜해 두었어요");
              }}
            >
              모두 찜하기
            </Button>
          </div>
        </div>
      ))}
    </Card>
  );
}

/** 피부 루틴에서 빠진 단계와, 그 단계에 맞는 제품 */
function GroomGaps() {
  const [skin] = useSkinType();
  const [products, setProducts, ready] = useSkinProducts();
  const toast = useToast();
  const [step, setStep] = useState<Step | null>(null);
  const missing = useMemo(() => {
    if (!ready) return [];
    const plan = skinPlan(skin, products);
    return [...new Set([...plan.am, ...plan.pm].filter((s) => !s.product).map((s) => s.step))];
  }, [skin, products, ready]);
  const cur = step && missing.includes(step) ? step : missing[0];
  if (!cur) return null;
  return (
    <section className="mt-8">
      <h2 className="mb-1 text-[1.125rem] font-bold">그루밍에서 빠진 것</h2>
      <div className="mb-3 flex flex-wrap gap-2">
        {missing.map((m) => (
          <Chip key={m} on={m === cur} onClick={() => setStep(m)}>
            {STEP_LABEL[m]}
          </Chip>
        ))}
      </div>
      <div>
        <BeautyList
          grid
          products={beautyFor(cur, skin).slice(0, 3)}
          owned={products.map((p) => p.name)}
          onAdd={(bp) => {
            const sp = beautyToSkinProduct(bp, uid());
            setProducts((ps) => [...ps, sp]);
            toast(`루틴에 넣었어요: ${bp.name}`, { label: "되돌리기", run: () => setProducts((ps) => ps.filter((x) => x.id !== sp.id)) });
          }}
        />
      </div>
    </section>
  );
}

const CATS: { v: Category | "all"; label: string }[] = [
  { v: "all", label: "전체" },
  { v: "outer", label: "아우터" },
  { v: "top", label: "상의" },
  { v: "bottom", label: "하의" },
  { v: "shoes", label: "신발" },
];
const PRICE_BANDS = [
  { label: "모든 가격", range: [0, Infinity] },
  { label: "5만원 아래", range: [0, 50000] },
  { label: "5~10만원", range: [50000, 100000] },
  { label: "10만원 이상", range: [100000, Infinity] },
] as const;
const SUGGEST = ["코트", "니트", "슬랙스", "로퍼", "데님", "셔츠", "패딩", "스니커즈"];

function Browse({ onOpen, wishIds, closet, profile }: { onOpen: (p: Product, mock: boolean) => void; wishIds: Set<string>; closet: Item[]; profile: Profile }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Category | "all">("outer");
  const [res, setRes] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [sort, setSort] = useState<"rec" | "fit" | "low" | "sale">("rec");
  const [band, setBand] = useState<0 | 1 | 2 | 3>(0);
  // 퍼스널 컬러가 있으면: 상의·아우터 중 톤에 안 맞는 색 빼기
  const [toneOnly, setToneOnly] = useState(false);
  const seq = useRef(0);
  // 옷장 궁합: 더하면 늘어나는 조합 수 (궁합순을 고를 때만 계산)
  const fit = useMemo(() => {
    const m = new Map<string, number>();
    if (sort !== "fit") return m;
    const impact = impactAgainst(closet, profile);
    for (const p of res?.products ?? []) if (p.catalog) m.set(p.id, impact(productToItem(p.catalog, "f:" + p.id, "")).combosAdded);
    return m;
  }, [sort, res, closet, profile]);
  const list = useMemo(() => {
    const fp = (p: Product) => p.salePrice ?? p.price ?? Infinity;
    const [lo, hi] = PRICE_BANDS[band]!.range;
    const tone = toneOnly ? profile.tone : undefined;
    const ps = (res?.products ?? []).filter(
      (p) =>
        (band === 0 || (fp(p) >= lo && fp(p) < hi)) &&
        !(tone && p.catalog && (p.catalog.category === "top" || p.catalog.category === "outer") && p.catalog.colors[0] && toneFit(p.catalog.colors[0], tone) < 0),
    );
    if (sort === "low") ps.sort((a, b) => fp(a) - fp(b));
    if (sort === "sale") ps.sort((a, b) => discountOf(b) - discountOf(a));
    if (sort === "fit") ps.sort((a, b) => (fit.get(b.id) ?? -1) - (fit.get(a.id) ?? -1));
    return ps;
  }, [res, sort, band, fit, toneOnly, profile.tone]);

  useEffect(() => {
    const id = ++seq.current;
    const t = setTimeout(
      () => {
        // 앞서 보낸 검색이 아직 안 끝났어도 로딩 표시를 끈다 (그 결과는 seq로 버려진다)
        if (!q.trim() && cat === "all") {
          setLoading(false);
          return setRes(null);
        }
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

  const [recent] = useRecentProducts();
  return (
    <>
      {recent.length > 0 && !q && (
        <section className="mb-5">
          <h2 className="mb-2 text-[0.9375rem] font-bold">최근 본 상품</h2>
          <ul className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-2.5 overflow-x-auto px-4 lg:mx-0 lg:scroll-px-0 lg:px-0">
            {recent.map((p) => (
              <li key={p.id} className="w-24 shrink-0 snap-start lg:w-28">
                <ProductCard compact p={p} wished={wishIds.has(p.id)} onOpen={() => onOpen(p, !!p.catalog)} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="mb-3 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative lg:w-96">
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-mute" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4 4" />
          </svg>
          <input className={`${inputCls} pl-10`} value={q} onChange={(e) => {
              // 새로 검색하면 카테고리는 전체로 (아우터에서 '로퍼'를 찾지 않게)
              if (!q && e.target.value) setCat("all");
              setQ(e.target.value);
            }} placeholder="예: 네이비 니트, 브라운 로퍼" inputMode="search" enterKeyHint="search" aria-label="상품 검색" />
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
            <button key={s} onClick={() => (setCat("all"), setQ(s))} className="min-h-8 rounded-full border border-line px-3 text-[0.8125rem] text-mute hover:bg-panel">
              #{s}
            </button>
          ))}
        </div>
      )}
      {res && res.products.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-2 text-[0.75rem] text-mute">
            상품 {list.length}개{res.error === "offline" ? " · 오프라인이라 받아 둔 상품" : ""}
          </p>
          <div className="flex flex-wrap gap-1 text-[0.8125rem]">
          <select value={band} onChange={(e) => setBand(Number(e.target.value) as 0 | 1 | 2 | 3)} aria-label="가격대" className="min-h-8 rounded-full bg-panel px-3 text-[0.8125rem]">
            {PRICE_BANDS.map((b, i) => (
              <option key={b.label} value={i}>
                {b.label}
              </option>
            ))}
          </select>
          {profile.tone && (
            <button onClick={() => setToneOnly((v) => !v)} aria-pressed={toneOnly} className={`min-h-8 rounded-full px-3 text-[0.8125rem] ${toneOnly ? "bg-ink font-semibold text-bg" : "bg-panel"}`}>
              {TONE_INFO[profile.tone].label} 색
            </button>
          )}
          <div className="flex gap-1 text-[0.8125rem]" role="group" aria-label="정렬">
            {([["rec", "추천순"], ["fit", "옷장 궁합순"], ["low", "낮은 가격순"], ["sale", "할인율순"]] as const).map(([v, l]) => (
              <button key={v} onClick={() => setSort(v)} aria-pressed={sort === v} className={`min-h-8 rounded-full px-2.5 ${sort === v ? "bg-ink font-semibold text-bg" : "text-mute hover:bg-panel"}`}>
                {l}
              </button>
            ))}
          </div>
          </div>
        </div>
      )}
      {loading && !res ? (
        <ul className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 8 }, (_, i) => (
            <li key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-panel" />
          ))}
        </ul>
      ) : res && list.length > 0 ? (
        <ul className={`grid grid-cols-2 gap-x-3 gap-y-5 transition-opacity sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 ${loading ? "opacity-60" : ""}`}>
          {list.map((p) => (
            <li key={p.id} className="min-w-0">
              <ProductCard p={p} wished={wishIds.has(p.id)} onOpen={() => onOpen(p, res.mode === "mock")} />
              {sort === "fit" && fit.has(p.id) && <p className="mt-0.5 text-[0.75rem] font-semibold tabular-nums text-ac">조합 +{fit.get(p.id)}</p>}
            </li>
          ))}
        </ul>
      ) : res ? (
        <Empty
          title="맞는 상품이 없어요"
          body={res.products.length ? "이 가격대에는 없어요. 가격대를 넓혀 보세요." : "다른 말로 검색해 보세요."}
          action={
            <a href={res.searchUrl} target="_blank" rel="noreferrer" className="flex min-h-11 items-center rounded-2xl bg-ink px-4 text-[0.875rem] font-semibold text-bg">
              무신사에서 검색
            </a>
          }
        />
      ) : null}
    </>
  );
}

/** 받침이 있으면 "을", 없으면 "를" */
const eulReul = (w: string) => {
  const c = w.charCodeAt(w.length - 1);
  return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? "을" : "를";
};

export default function ShopPage() {
  const toast = useToast();
  const [closet, setCloset, ready] = useCloset();
  const [profile] = useProfile();
  const [wish] = useWishProducts();
  const [tab, setTab] = useState<Tab>("pick");
  // 오늘 화면의 "찜한 상품 가격 내림"에서 들어오면 찜 탭으로
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tab");
    if (t === "wish" || t === "browse") setTab(t);
    // ?p=상품 id 로 들어오면 그 상품을 바로 연다
    const id = new URLSearchParams(window.location.search).get("p");
    const c = id ? CATALOG.find((x) => x.id === id) : undefined;
    if (c) setOpen({ p: catalogToProduct(c), mock: true });
    if (new URLSearchParams(window.location.search).get("orders")) setOrdersOpen(true);
    // 한 번 열었으면 주소에서 지운다 (새로고침·뒤로 가기 때 같은 창이 또 열리지 않게)
    if (window.location.search) history.replaceState(null, "", "/shop");
  }, []);
  const [orders] = useOrders();
  const [ordersOpen, setOrdersOpen] = useState(false);
  const openOrders = orders.filter(isOpenOrder);
  useEffect(() => {
    const on = () => {
      setOpen(null);
      setOrdersOpen(true);
      if (window.location.search) history.replaceState(null, "", "/shop");
    };
    window.addEventListener("mycodi:orders", on);
    // ⌘K로 같은 쇼핑 화면에서 탭을 바꿀 때
    const onTab = (e: Event) => {
      const t = (e as CustomEvent<string>).detail;
      if (t === "wish" || t === "browse" || t === "pick") {
        setOpen(null);
        setTab(t);
        history.replaceState(null, "", "/shop");
      }
    };
    window.addEventListener("mycodi:shop-tab", onTab);
    return () => {
      window.removeEventListener("mycodi:orders", on);
      window.removeEventListener("mycodi:shop-tab", onTab);
    };
  }, []);
  const [priceLog] = usePriceLog();
  const today = todayStr();
  const [open, setOpen] = useState<{ p: Product; mock: boolean } | null>(null);
  const gaps = useMemo(() => (ready ? findGaps(closet, profile, 6) : []), [closet, profile, ready]);
  const wishIds = useMemo(() => new Set(wish.map((w) => w.id)), [wish]);
  const drops = useMemo(() => {
    const m = new Map<string, string>();
    for (const p of wish) {
      const d = priceDrop(insightFor(p, today, priceLog));
      if (d) m.set(p.id, d);
    }
    return m;
  }, [wish, today, priceLog]);
  const wishTotal = wish.reduce((s, p) => s + (p.salePrice ?? p.price ?? 0), 0);
  // 찜한 상품을 내 옷장과의 궁합(늘어나는 조합 수) 순으로
  const wishRanked = useMemo(() => {
    if (tab !== "wish" || !ready) return wish.map((p) => ({ p, add: undefined as number | undefined }));
    const impact = impactAgainst(closet, profile);
    return wish
      .map((p) => ({ p, add: p.catalog ? impact(productToItem(p.catalog, "w:" + p.id, "")).combosAdded : undefined }))
      .sort((a, b) => (b.add ?? -1) - (a.add ?? -1));
  }, [wish, closet, profile, tab, ready]);
  const preview = useMemo(() => {
    if (tab !== "wish" || !ready) return [];
    const items = wish.filter((p) => p.catalog).map((p) => productToItem(p.catalog!, "w:" + p.id, ""));
    return previewWith(items, closet, profile, 4);
  }, [wish, closet, profile, tab, ready]);

  function markOwned(g: Gap) {
    const e = g.essential;
    const it = { id: uid(), name: e.name.replace(/^\S+\s/, ""), category: e.category, sub: e.sub, colors: [e.color], warmth: e.warmth, formality: e.formality, wornDates: [], createdAt: new Date().toISOString() };
    setCloset((prev) => [it, ...prev]);
    // 카드가 바로 사라지므로 무엇이 어디로 갔는지 알리고 되돌릴 수 있게
    toast(`${e.name}${eulReul(e.name)} 옷장에 넣었어요`, { label: "되돌리기", run: () => setCloset((c) => c.filter((i) => i.id !== it.id)) });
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
      <BudgetBar className="mb-3 lg:max-w-xl" />
      {openOrders.length > 0 && (
        <button onClick={() => setOrdersOpen(true)} className="lift mb-4 flex w-full items-center gap-3 rounded-2xl bg-panel px-4 py-3 text-left lg:max-w-xl">
          <span className="min-w-0 flex-1">
            <span className="block text-[0.9375rem] font-semibold">주문·배송 {openOrders.length}건</span>
            <span className="block truncate text-[0.8125rem] text-mute">
              {openOrders.slice(0, 2).map((o) => `${o.name} ${STAGE_LABEL[deliveryStatus(o, today).stage]}`).join(" · ")}
            </span>
          </span>
          <span className="text-[0.8125rem] font-semibold text-ac">보기 →</span>
        </button>
      )}
      {tab === "pick" && (
        <>
          {ready && <BudgetCard closet={closet} profile={profile} onOpen={openP} wishIds={wishIds} />}
          <h2 className="mb-1 text-[1.125rem] font-bold">빠진 기본템</h2>
          {!ready ? null : gaps.length === 0 ? (
            <Card>
              <p>{closet.length ? "지금 옷장은 기본템이 잘 갖춰져 있어요. 둘러보기에서 취향대로 골라 보세요." : "옷장에 옷을 넣으면 무엇이 빠졌는지 알려 드려요."}</p>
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

      {tab === "pick" && <GroomGaps />}

      {tab === "browse" && <Browse onOpen={openP} wishIds={wishIds} closet={closet} profile={profile} />}

      {tab === "wish" &&
        (wish.length === 0 ? (
          <Empty title="찜한 상품이 없어요" body="상품을 눌러 ♡ 찜을 누르면 여기 모여요. 가격과 내 옷장과의 궁합을 나중에 다시 볼 수 있어요." action={<Button onClick={() => setTab("browse")}>둘러보기</Button>} />
        ) : (
          <>
            <Card className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-[0.8125rem] text-mute">찜한 {wish.length}개 모두 사면</p>
                <p className="text-[1.375rem] font-bold tabular-nums">{won(wishTotal)}</p>
              </div>
              <p className="max-w-[12rem] text-right text-[0.75rem] text-mute">
                {drops.size > 0 && <b className="mb-0.5 block text-[0.8125rem] text-sale">가격이 좋은 찜 {drops.size}개</b>}
                내 옷장과 잘 맞는 순서예요. 산 옷은 상품을 눌러 바로 옷장에 넣을 수 있어요.
              </p>
            </Card>
            {preview.length > 0 && (
              <section className="mb-6">
                <h2 className="mb-2 text-[1.0625rem] font-bold">찜한 걸 사면 이렇게 입어요</h2>
                <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
                  {preview.map((x, i) => {
                    const items = outfitItems(x.pick);
                    return (
                      <li key={i} className="min-w-0">
                        <OutfitBoard pieces={items.map((it) => ({ ...itemToPiece(it), key: it.id }))} className="aspect-square" />
                        <p className="mt-1 text-[0.75rem] text-mute">
                          {TPO_LABEL[x.tpo]} · {x.temp}° 안팎
                        </p>
                        <p className="truncate text-[0.75rem]">
                          {items.map((it) => (it.id.startsWith("w:") ? `♥${it.name}` : it.name)).join(" · ")}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
            <h2 className="mb-2 text-[1.0625rem] font-bold">찜한 상품</h2>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {wishRanked.map(({ p, add }, i) => (
                <li key={p.id} className="min-w-0">
                  <ProductCard p={p} wished onOpen={() => openP(p, !!p.catalog)} />
                  {drops.get(p.id) && <p className="mt-0.5 text-[0.75rem] font-semibold text-sale">↓ {drops.get(p.id)}</p>}
                  {add !== undefined && (
                    <p className="mt-0.5 text-[0.75rem] font-semibold tabular-nums text-ac">
                      {i === 0 && wishRanked.length > 1 ? "먼저 사기 좋아요 · " : ""}조합 +{add}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </>
        ))}

      <Sheet open={ordersOpen} onClose={() => setOrdersOpen(false)} title="주문·배송">
        <OrdersPanel />
      </Sheet>

      <Sheet wide open={open !== null} onClose={() => setOpen(null)} title="상품 정보">
        {open && <ProductDetail key={open.p.id} p={open.p} mock={open.mock} onAdded={() => setOpen(null)} onOpenOther={(p) => setOpen({ p, mock: true })} />}
      </Sheet>
    </Page>
  );
}

