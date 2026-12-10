"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { TPO_LABEL, impactOf, outfitItems, pairWith, priceInsight, productToItem, recommendSize, recordPrice, ownershipCost, sampleStock, STAGE_LABEL, deliveryStatus, similarOwned, stockLabel, tryOn } from "@mycodi/engine";
import { ItemThumb } from "./ItemThumb";
import { Garment } from "./Garment";
import { OutfitBoard, itemToPiece } from "./OutfitBoard";
import { useToast } from "./Toast";
import { Button } from "./ui";
import { useCloset, usePriceLog, useProfile, useRecentProducts, useRestockWatch, useWishProducts, useOrders } from "@/lib/data";
import { historyFor, nowPrice } from "@/lib/price";
import { PriceChart } from "@/components/PriceChart";
import { SizeReviews } from "@/components/SizeReviews";
import { BenefitBox } from "@/components/BenefitBox";
import { useMonthBudget } from "@/components/BudgetBar";
import { searchProducts } from "@/lib/shop-client";
import { catalogToProduct, type Product, type SearchResult } from "@/lib/shop-types";
import { todayStr, uid } from "@/lib/store";

export const won = (n: number) => `${n.toLocaleString()}원`;

export function discountOf(p: Product): number {
  return p.price && p.salePrice ? Math.round((1 - p.salePrice / p.price) * 100) : 0;
}

export function ProductImage({ p, className = "" }: { p: Product; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-panel ${className}`}>
      {p.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.image} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
      ) : p.catalog ? (
        <Garment category={p.catalog.category} sub={p.catalog.sub} colors={p.catalog.colors} className="absolute inset-0 h-full w-full p-[14%]" />
      ) : null}
    </div>
  );
}

export function Price({ p, big }: { p: Product; big?: boolean }) {
  const d = discountOf(p);
  const final = p.salePrice ?? p.price;
  if (!final) return null;
  return (
    <p className={`flex items-baseline gap-1.5 tabular-nums ${big ? "text-[22px]" : "text-[14px]"}`}>
      {d > 0 && <span className="font-bold text-sale">{d}%</span>}
      <span className="font-bold">{won(final)}</span>
      {d > 0 && big && <span className="text-[14px] text-mute line-through">{won(p.price!)}</span>}
    </p>
  );
}

/** 상품 목록 한 칸 */
export function ProductCard({ p, onOpen, wished, compact }: { p: Product; onOpen: () => void; wished?: boolean; compact?: boolean }) {
  return (
    <button onClick={onOpen} className="lift block w-full min-w-0 text-left">
      <div className="relative">
        <ProductImage p={p} className="aspect-[4/5]" />
        {wished && (
          <span className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-bg/90 text-[13px] text-sale" role="img" aria-label="찜함">
            ♥
          </span>
        )}
      </div>
      {p.brand && <p className="mt-1.5 truncate text-[12px] font-semibold">{p.brand}</p>}
      <p className="line-clamp-2 text-[13px] leading-snug">{p.name}</p>
      <Price p={p} />
      {p.rating && !compact && (
        <p className="text-[11px] text-mute tabular-nums">
          ★ {p.rating.toFixed(1)} · 후기 {p.reviews?.toLocaleString()}
        </p>
      )}
    </button>
  );
}

/** 상품 상세: 내 옷장에 입혀 보기, 찜, 옷장에 넣기 */
export function ProductDetail({ p, mock, onAdded, narrow, onOpenOther }: { p: Product; mock?: boolean; onAdded?: () => void; narrow?: boolean; onOpenOther?: (p: Product) => void }) {
  const [closet, setCloset] = useCloset();
  const [profile] = useProfile();
  const [wish, setWish] = useWishProducts();
  const toast = useToast();
  const root = useRef<HTMLDivElement>(null);
  const [, setRecent] = useRecentProducts();
  const recentRef = useRef(setRecent);
  recentRef.current = setRecent;
  // 최근 본 상품. setter는 렌더마다 바뀔 수 있어 ref로 잡고, 상품이 바뀔 때만 기록한다.
  useEffect(() => {
    recentRef.current((r) => [p, ...r.filter((x) => x.id !== p.id)].slice(0, 12));
  }, [p]);
  // 다른 상품으로 넘어가면 시트 맨 위로
  useEffect(() => {
    root.current?.closest(".overflow-y-auto")?.scrollTo({ top: 0 });
  }, [p.id]);
  const wished = wish.some((w) => w.id === p.id);
  const [priceLog, setPriceLog] = usePriceLog();
  const today = todayStr();
  const wishEntry = wish.find((w) => w.id === p.id);
  const hist = useMemo(() => historyFor(p, today, priceLog), [p, today, priceLog]);
  const insight = useMemo(() => priceInsight(hist.points, wishEntry?.wishPrice), [hist, wishEntry?.wishPrice]);
  // 실제 상품은 볼 때마다 가격을 남겨 흐름을 만든다
  const logRef = useRef(setPriceLog);
  logRef.current = setPriceLog;
  useEffect(() => {
    const cur = nowPrice(p);
    if (!p.catalog && cur) logRef.current((l) => ({ ...l, [p.id]: recordPrice(l[p.id] ?? {}, todayStr(), cur) }));
  }, [p]);
  const item = useMemo(() => (p.catalog ? productToItem(p.catalog, "try:" + p.id, todayStr()) : undefined), [p]);
  const fits = useMemo(() => (item ? tryOn(item, closet, profile) : []), [item, closet, profile]);
  const [perWeek, setPerWeek] = useState(1);
  const cost = useMemo(() => (item && nowPrice(p) ? ownershipCost(item, nowPrice(p)!, todayStr(), 24, perWeek) : undefined), [item, p, perWeek]);
  const impact = useMemo(() => (item ? impactOf(item, closet, profile) : undefined), [item, closet, profile]);
  const dupes = useMemo(() => (item ? similarOwned(item, closet) : []), [item, closet]);
  const canPair = !!onOpenOther;
  const pairs = useMemo(() => (p.catalog && canPair ? pairWith(p.catalog, closet, profile).map((x) => ({ ...x, p: catalogToProduct(x.product) })) : []), [p, closet, profile, canPair]);
  const size = useMemo(() => (p.catalog ? recommendSize(p.catalog, profile) : undefined), [p, profile]);
  const [watch, setWatch] = useRestockWatch();
  const [picked, setPicked] = useState<string>();
  // 알림 건 사이즈가 있으면 그 사이즈부터 보여 준다
  const watchedSize = watch.find((w) => w.productId === p.id)?.size;
  const chosenDefault = watchedSize ?? (size?.pick || undefined);
  const chosen = picked ?? chosenDefault;
  const stock = chosen ? sampleStock(p.id, chosen, today) : undefined;
  const watching = !!chosen && watch.some((w) => w.productId === p.id && w.size === chosen);
  function toggleWatch() {
    if (!chosen) return;
    setWatch((ws) => (watching ? ws.filter((w) => !(w.productId === p.id && w.size === chosen)) : [...ws, { productId: p.id, size: chosen, since: today, name: p.name }]));
    toast(watching ? "재입고 알림을 껐어요" : `${chosen} 사이즈가 들어오면 오늘 화면에 알려 드릴게요`);
  }
  const [orders, setOrders] = useOrders();
  const mb = useMonthBudget();
  const overBy = mb.budget > 0 && nowPrice(p) ? mb.spend.total + nowPrice(p)! - mb.budget : 0;
  const order = orders.find((o) => o.productId === p.id && !o.closetOn && !o.returnedOn);
  function placeOrder() {
    const o = { id: uid(), productId: p.id, name: p.name, price: p.salePrice ?? p.price, size: chosen, orderedOn: today };
    setOrders((os) => [o, ...os]);
    setWish((w) => w.filter((x) => x.id !== p.id));
    toast("주문을 기록했어요. 쇼핑 → 주문·배송에서 따라가요 (예시)", { label: "되돌리기", run: () => setOrders((os) => os.filter((x) => x.id !== o.id)) });
  }
  const owned = closet.some((i) => i.source?.url === p.url && i.name === item?.name);

  function toggleWish() {
    setWish((w) => (wished ? w.filter((x) => x.id !== p.id) : [{ ...p, wishedOn: todayStr(), wishPrice: nowPrice(p) }, ...w]));
    toast(wished ? "찜을 해제했어요" : "찜했어요");
  }

  function addToCloset() {
    if (!p.catalog) return;
    const it = { ...productToItem(p.catalog, uid(), new Date().toISOString()), source: { price: p.salePrice ?? p.price, mall: "musinsa", url: p.url } };
    setCloset((c) => [it, ...c]);
    setWish((w) => w.filter((x) => x.id !== p.id));
    toast("옷장에 넣었어요", { label: "되돌리기", run: () => setCloset((c) => c.filter((i) => i.id !== it.id)) });
    onAdded?.();
  }

  return (
    <div ref={root} className={`grid grid-cols-1 gap-5 ${narrow ? "" : "lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-7"}`}>
      <div className={narrow ? "" : "lg:sticky lg:top-0 lg:self-start"}>
        <ProductImage p={p} className={`mx-auto aspect-[4/5] w-full max-w-[200px] ${narrow ? "" : "lg:max-w-none"}`} />
        {mock && <p className="mt-2 text-center text-[12px] text-mute">예시 상품이에요. 무신사 연결 전까지 보여 주는 가상 데이터입니다.</p>}
      </div>

      <div className="min-w-0 space-y-5">
        <div>
          {p.brand && <p className="text-[14px] font-semibold">{p.brand}</p>}
          <h3 className="text-[20px] font-bold leading-snug">{p.name}</h3>
          <div className="mt-1.5">
            <Price p={p} big />
          </div>
          {p.rating && (
            <p className="mt-1 text-[13px] text-mute tabular-nums">
              ★ {p.rating.toFixed(1)} · 후기 {p.reviews?.toLocaleString()}개
            </p>
          )}
          {p.catalog?.detail && <p className="mt-2 rounded-xl bg-panel px-3 py-2 text-[13px]">{p.catalog.detail}</p>}
        </div>

        {p.catalog && nowPrice(p) && <BenefitBox id={p.id} brand={p.brand} price={nowPrice(p)!} />}

        {insight && <PriceChart points={hist.points} insight={insight} sample={hist.sample} />}

        {p.catalog && (
          <section>
            <h4 className="mb-2 font-bold">
              내 사이즈 <span className="text-[12px] font-normal text-mute">키·몸무게 기준 참고용</span>
            </h4>
            {size ? (
              <>
                <div className="flex gap-1.5" role="radiogroup" aria-label="사이즈">
                  {size.sizes.map((x) => {
                    const st = stockLabel(sampleStock(p.id, x, today));
                    const on = x === chosen;
                    return (
                      <button
                        key={x}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => setPicked(x)}
                        className={`flex min-h-12 flex-1 flex-col items-center justify-center rounded-xl text-[14px] tabular-nums ${on ? "bg-ac font-bold text-onac" : "bg-panel text-ink"}`}
                      >
                        <span className={st === "품절" && !on ? "text-mute line-through" : ""}>{x}</span>
                        {st && <span className={`text-[11px] font-normal ${on ? "" : st === "품절" ? "text-mute" : "text-sale"}`}>{st}</span>}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1.5 text-[13px] text-mute">
                  {size.pick && <b className="text-ink">{size.pick} 추천. </b>}
                  {size.note}
                </p>
                {watching && stock && stock.left > 0 && (
                  <div className="mt-2 flex items-center gap-3 rounded-2xl bg-acbg p-3">
                    <p className="min-w-0 flex-1 text-[13px] text-ac">
                      <b>{chosen}</b> 재입고됐어요{stockLabel(stock) ? ` · ${stockLabel(stock)}` : ""}
                    </p>
                    <Button variant="ghost" className="shrink-0" onClick={toggleWatch}>
                      알림 끄기
                    </Button>
                  </div>
                )}
                {chosen && stock && stock.left === 0 && (
                  <div className="mt-2 flex items-center gap-3 rounded-2xl bg-panel p-3">
                    <p className="min-w-0 flex-1 text-[13px]">
                      <b>{chosen}</b> 품절 · {Number(stock.restockOn!.slice(5, 7))}월 {Number(stock.restockOn!.slice(8))}일 재입고 예정
                      <span className="block text-[12px] text-mute">예시 재고예요</span>
                    </p>
                    <Button variant={watching ? "ghost" : "primary"} className="shrink-0" aria-pressed={watching} onClick={toggleWatch}>
                      {watching ? "알림 받는 중" : "재입고 알림"}
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <p className="rounded-2xl bg-panel p-3 text-[13px] text-mute">
                키와 몸무게를 넣으면 사이즈를 골라 드려요.{" "}
                <Link href="/me" className="font-semibold text-ac">
                  내 정보에서 넣기 →
                </Link>
              </p>
            )}
          </section>
        )}

        {p.catalog && <SizeReviews product={p.catalog} body={profile} pick={size?.pick || undefined} />}

        {dupes.length > 0 && !owned && (
          <div className="flex items-center gap-3 rounded-2xl border border-warn/40 bg-warn/5 p-3">
            <div className="flex shrink-0 -space-x-3">
              {dupes.slice(0, 3).map((d) => (
                <ItemThumb key={d.id} item={d} className="h-12 w-10 rounded-lg ring-2 ring-bg" />
              ))}
            </div>
            <p className="min-w-0 text-[13px] leading-snug">
              <b>비슷한 옷이 이미 {dupes.length}벌 있어요</b>
              <span className="block truncate text-mute">
                {dupes
                  .slice(0, 2)
                  .map((d) => `${d.name} (${d.wornDates.length}번 입음)`)
                  .join(", ")}
              </span>
            </p>
          </div>
        )}

        {impact && (
          <div className={`grid gap-2 ${impact.unblocks > 0 ? "grid-cols-2" : "grid-cols-1"}`}>
            <div className="rounded-2xl border border-line p-3">
              <p className="text-[12px] text-mute">내 옷장에 더하면</p>
              <p className="text-[20px] font-bold tabular-nums text-ac">+{impact.combosAdded}</p>
              <p className="text-[12px] text-mute">새 조합</p>
            </div>
            {impact.unblocks > 0 && <div className="rounded-2xl border border-line p-3">
              <p className="text-[12px] text-mute">새로 입을 수 있는</p>
              <p className="text-[20px] font-bold tabular-nums">{impact.unblocks}</p>
              <p className="text-[12px] text-mute">날씨·자리</p>
            </div>}
          </div>
        )}

        {cost && (
          <section className="rounded-2xl border border-line p-3">
            <div className="flex items-baseline justify-between gap-2">
              <h4 className="font-bold">2년 입고 팔면</h4>
              <div className="flex gap-1" role="radiogroup" aria-label="입는 횟수">
                {[1, 2, 3].map((n) => (
                  <button
                    key={n}
                    role="radio"
                    aria-checked={perWeek === n}
                    onClick={() => setPerWeek(n)}
                    className={`min-h-8 rounded-full px-2.5 text-[12px] ${perWeek === n ? "bg-ink font-semibold text-bg" : "bg-panel"}`}
                  >
                    주 {n}회
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-2 text-[14px] tabular-nums">
              한 번 입는 데 <b className="text-[18px]">{won(cost.perWear)}</b>
            </p>
            <p className="mt-0.5 text-[12px] text-mute tabular-nums">
              {cost.wears}번 입고 약 {won(cost.resale)}에 되팔면 실제로 쓴 돈 {won(cost.net)} · 예시 중고 시세
            </p>
          </section>
        )}

        {fits.length > 0 && (
          <section>
            <h4 className="mb-2 font-bold">내 옷장과 입어 보면</h4>
            <ul className="grid grid-cols-2 gap-2.5">
              {fits.map((f, i) => {
                const items = outfitItems(f.pick);
                return (
                  <li key={i}>
                    <OutfitBoard pieces={items.map((x) => ({ ...itemToPiece(x), key: x.id }))} className="aspect-square" />
                    <p className="mt-1 text-[12px] text-mute">
                      {TPO_LABEL[f.tpo]} · {f.temp}° 안팎
                    </p>
                    <p className="truncate text-[12px]">{items.filter((x) => x.id !== item!.id).map((x) => x.name).join(" · ")}</p>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
        {item && fits.length === 0 && <p className="rounded-2xl bg-panel p-3 text-[13px] text-mute">지금 옷장에는 이 옷과 맞는 조합이 없어요. 함께 입을 옷이 더 필요해요.</p>}

        {pairs.length > 0 && (
          <section>
            <h4 className="mb-2 font-bold">같이 사면 좋은 상품</h4>
            <ul className="grid grid-cols-3 gap-2.5">
              {pairs.map((x) => (
                <li key={x.p.id} className="min-w-0">
                  <ProductCard p={x.p} onOpen={() => onOpenOther?.(x.p)} />
                  <p className="text-[11px] font-semibold text-ac tabular-nums">같이 사면 +{x.combosAdded} 더</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="space-y-2">
          {mb.budget > 0 && nowPrice(p) && (
            <p className={`text-[13px] tabular-nums ${overBy > 0 ? "font-semibold text-warn" : "text-mute"}`}>
              {overBy > 0 ? `사면 이번 달 예산을 ${won(overBy)} 넘어요` : `사도 이번 달 예산 ${won(-overBy)} 남아요`}
            </p>
          )}
          <div className="flex gap-2">
            <a href={p.url} target="_blank" rel="noreferrer" className="flex min-h-12 flex-1 items-center justify-center rounded-2xl bg-ink text-[15px] font-semibold text-bg">
              무신사에서 보기
            </a>
            <Button variant="ghost" onClick={toggleWish} aria-pressed={wished} className={wished ? "text-sale" : ""}>
              {wished ? "♥ 찜함" : "♡ 찜"}
            </Button>
          </div>
          {p.catalog && (
            <div className="flex gap-2">
              <Button variant="ghost" className="flex-1" onClick={addToCloset} disabled={owned}>
                {owned ? "이미 옷장에 있어요" : "샀어요, 옷장에 넣기"}
              </Button>
              {order ? (
                <Link href="/shop?orders=1" onClick={(e) => {
                    if (location.pathname === "/shop") e.preventDefault();
                    window.dispatchEvent(new Event("mycodi:orders"));
                  }} className="flex min-h-12 flex-1 items-center justify-center rounded-2xl border border-line px-3 text-center text-[14px] font-semibold">
                  {STAGE_LABEL[deliveryStatus(order, today).stage]} →
                </Link>
              ) : (
                !owned && (
                  <Button variant="ghost" className="flex-1" onClick={placeOrder}>
                    주문했어요{chosen ? ` · ${chosen}` : ""}
                  </Button>
                )
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** 시트 안에서 검색어 하나로 상품을 고르고 상세까지 보는 패널 */
export function ShopPanel({ query, title, category, onBack, narrow }: { query: string; title: string; category?: string; onBack: () => void; narrow?: boolean }) {
  const [res, setRes] = useState<SearchResult | null>(null);
  const [sel, setSel] = useState<Product | null>(null);
  const [wish] = useWishProducts();
  useEffect(() => {
    let live = true;
    searchProducts(query, category).then((r) => live && setRes(r));
    return () => {
      live = false;
    };
  }, [query, category]);

  return (
    <div>
      <button onClick={() => (sel ? setSel(null) : onBack())} className="mb-3 flex min-h-10 items-center gap-1 text-[14px] font-semibold text-mute">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="m15 6-6 6 6 6" />
        </svg>
        {sel ? "목록으로" : "돌아가기"}
      </button>
      {sel ? (
        <ProductDetail key={sel.id} p={sel} mock={res?.mode === "mock"} onAdded={onBack} narrow={narrow} onOpenOther={setSel} />
      ) : (
        <>
          <h3 className="text-[18px] font-bold">{title}</h3>
          <p className="mb-3 text-[13px] text-mute">
            {res?.mode === "mock" ? "예시 상품 · " : ""}검색어: {query}
          </p>
          {!res ? (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {Array.from({ length: 6 }, (_, i) => (
                <li key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-panel" />
              ))}
            </ul>
          ) : res.products.length ? (
            <ul className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3">
              {res.products.slice(0, 9).map((p) => (
                <li key={p.id} className="min-w-0">
                  <ProductCard p={p} wished={wish.some((w) => w.id === p.id)} onOpen={() => setSel(p)} />
                </li>
              ))}
            </ul>
          ) : (
            <a href={res.searchUrl} target="_blank" rel="noreferrer" className="flex min-h-12 items-center justify-center rounded-2xl bg-ink text-[15px] font-semibold text-bg">
              무신사에서 검색
            </a>
          )}
        </>
      )}
    </div>
  );
}
