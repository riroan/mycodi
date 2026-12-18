"use client";
import type { BeautyProduct } from "@mycodi/engine";
import { musinsaSearchUrl } from "@/lib/shop-types";
import { won } from "./Product";
import { RemoteImg } from "./RemoteImg";

/** 용기 모양 일러스트 (튜브·병·펌프·자·틴) */
export function BeautyArt({ p, className = "" }: { p: BeautyProduct; className?: string }) {
  const c = p.tint;
  const dark = parseInt(c.slice(1, 3), 16) * 0.3 + parseInt(c.slice(3, 5), 16) * 0.59 + parseInt(c.slice(5, 7), 16) * 0.11 < 90;
  const line = dark ? "#8a96a3" : "#3b4450";
  const label = dark ? "rgba(255,255,255,.85)" : "rgba(255,255,255,.9)";
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <ellipse cx="50" cy="92" rx="22" ry="3" fill="currentColor" opacity=".08" />
      {p.shape === "tube" && (
        <g stroke={line} strokeWidth="2" strokeLinejoin="round">
          <path d="M34 14h32l-4 62H38z" fill={c} />
          <rect x="40" y="76" width="20" height="12" rx="2" fill={dark ? "#d9dde2" : "#2a3038"} />
          <rect x="40" y="34" width="20" height="22" rx="2" fill={label} stroke="none" />
        </g>
      )}
      {p.shape === "bottle" && (
        <g stroke={line} strokeWidth="2" strokeLinejoin="round">
          <rect x="43" y="10" width="14" height="12" rx="2" fill={dark ? "#d9dde2" : "#2a3038"} />
          <path d="M38 22h24v6c6 2 8 6 8 12v44a4 4 0 0 1-4 4H34a4 4 0 0 1-4-4V40c0-6 2-10 8-12z" fill={c} />
          <rect x="37" y="48" width="26" height="22" rx="2" fill={label} stroke="none" />
        </g>
      )}
      {p.shape === "pump" && (
        <g stroke={line} strokeWidth="2" strokeLinejoin="round">
          <path d="M46 8h14v5h-8v9h-6z" fill={dark ? "#d9dde2" : "#2a3038"} />
          <rect x="42" y="22" width="16" height="8" rx="1.5" fill={dark ? "#d9dde2" : "#2a3038"} />
          <rect x="32" y="30" width="36" height="58" rx="6" fill={c} />
          <rect x="38" y="48" width="24" height="24" rx="2" fill={label} stroke="none" />
        </g>
      )}
      {p.shape === "jar" && (
        <g stroke={line} strokeWidth="2" strokeLinejoin="round">
          <rect x="24" y="40" width="52" height="14" rx="3" fill={dark ? "#d9dde2" : "#2a3038"} />
          <rect x="26" y="54" width="48" height="34" rx="5" fill={c} />
          <rect x="34" y="62" width="32" height="16" rx="2" fill={label} stroke="none" />
        </g>
      )}
      {p.shape === "tin" && (
        <g stroke={line} strokeWidth="2" strokeLinejoin="round">
          <ellipse cx="50" cy="74" rx="30" ry="10" fill={c} />
          <path d="M20 58v16h60V58" fill={c} />
          <ellipse cx="50" cy="58" rx="30" ry="10" fill={c} />
          <ellipse cx="50" cy="58" rx="16" ry="5" fill={label} stroke="none" />
        </g>
      )}
    </svg>
  );
}

function PriceLine({ p }: { p: BeautyProduct }) {
  const off = p.salePrice ? Math.round((1 - p.salePrice / p.price) * 100) : 0;
  return (
    <p className="flex items-baseline gap-1.5 text-[0.875rem] tabular-nums">
      {off > 0 && <span className="font-bold text-sale">{off}%</span>}
      <span className="font-bold">{won(p.salePrice ?? p.price)}</span>
    </p>
  );
}

/** 그루밍 제품 목록(올리브영). onAdd가 있으면 "내 제품에 추가" 버튼을 보인다. */
export function BeautyList({ products, onAdd, owned = [], grid }: { products: BeautyProduct[]; onAdd?: (p: BeautyProduct) => void; owned?: string[]; grid?: boolean }) {
  return (
    <ul className={grid ? "grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3" : "space-y-2.5"}>
      {products.map((p) => {
        const has = owned.includes(`${p.brand} ${p.name}`);
        return (
          <li key={p.id} className="flex gap-3 rounded-2xl border border-line p-3">
            <div className="grid size-20 shrink-0 place-items-center rounded-xl bg-panel">
              <RemoteImg src={p.image} className="size-20 rounded-xl object-cover" fallback={<BeautyArt p={p} className="size-16" />} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[0.75rem] font-semibold">
                {p.brand}
              </p>
              <p className="truncate text-[0.9375rem] font-semibold">{p.name}</p>
              <PriceLine p={p} />
              <p className="truncate text-[0.75rem] text-mute">{p.detail}</p>
              {p.use && (
                <p className="mt-1 rounded-lg bg-panel px-2 py-1 text-[0.75rem]">
                  <b>언제</b> · {p.use}
                </p>
              )}
              <p className="text-[0.6875rem] text-mute tabular-nums">
                ★ {p.rating.toFixed(1)} · 후기 {p.reviews.toLocaleString()}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <a
                  href={p.shop ? `https://www.oliveyoung.co.kr/store/search/getSearchMain.do?query=${encodeURIComponent(`${p.brand} ${p.name}`)}` : musinsaSearchUrl(`남성 ${p.name}`)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-9 items-center whitespace-nowrap rounded-xl bg-panel px-3 text-[0.8125rem] font-semibold"
                >
                  {p.shop ? "올리브영" : "무신사"}
                </a>
                {onAdd && (
                  <button onClick={() => onAdd(p)} disabled={has} className="flex min-h-9 items-center whitespace-nowrap rounded-xl bg-ink px-3 text-[0.8125rem] font-semibold text-bg disabled:bg-panel disabled:text-mute">
                    {has ? "쓰는 중" : "내 제품에 추가"}
                  </button>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

