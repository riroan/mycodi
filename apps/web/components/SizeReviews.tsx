"use client";
import { useMemo, useState } from "react";
import { FIT_LABEL, sampleSizeReviews, summarizeSizeReviews, type CatalogProduct, type FitFeel } from "@mycodi/engine";

const pct = (n: number) => `${Math.round(n * 100)}%`;
const ORDER: FitFeel[] = ["small", "ok", "large"];
const SEG: Record<FitFeel, string> = { small: "bg-mute/50", ok: "bg-ac", large: "bg-ink/70" };

/** 사이즈 후기: 전체 사이즈 평가 + 나와 비슷한 체형이 산 사이즈 */
export function SizeReviews({ product, body, pick }: { product: CatalogProduct; body: { height?: number; weight?: number }; pick?: string }) {
  const reviews = useMemo(() => sampleSizeReviews(product), [product]);
  const s = useMemo(() => summarizeSizeReviews(reviews, body), [reviews, body]);
  const [more, setMore] = useState(false);
  const list = s.similar.length ? s.similar : reviews;
  const shown = list.slice(0, more ? 8 : 3);

  return (
    <section aria-labelledby="size-reviews">
      <h4 id="size-reviews" className="mb-1 font-bold">
        사이즈 후기 <span className="text-[12px] font-normal text-mute">{s.total}개 · 예시 후기</span>
      </h4>
      <p className="mb-2 text-[14px] font-semibold">{s.verdict}</p>

      <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full" aria-hidden>
        {ORDER.map((k) => (s.share[k] > 0 ? <span key={k} className={`h-full rounded-full ${SEG[k]}`} style={{ width: pct(s.share[k]) }} /> : null))}
      </div>
      <ul className="mt-1.5 flex justify-between text-[12px] text-mute tabular-nums">
        {ORDER.map((k) => (
          <li key={k} className="flex items-center gap-1">
            <span className={`size-2 rounded-full ${SEG[k]}`} aria-hidden />
            {FIT_LABEL[k]} <b className="text-ink">{pct(s.share[k])}</b>
          </li>
        ))}
      </ul>

      {s.similar.length > 0 && (
        <div className="mt-3 rounded-2xl bg-panel p-3">
          <p className="text-[13px]">
            나와 비슷한 체형 <b>{s.similar.length}명</b>이 산 사이즈
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {s.bySize.map((b) => (
              <span
                key={b.size}
                className={`rounded-full px-2.5 py-1 text-[13px] tabular-nums ${b.size === s.bestSize ? "bg-ac font-semibold text-onac" : "bg-card text-ink"}`}
              >
                {b.size} · {b.n}명{b.ok ? ` (딱 맞음 ${b.ok})` : ""}
              </span>
            ))}
          </div>
          {s.bestSize && (
            <p className="mt-2 text-[13px] text-mute">
              {pick && pick !== s.bestSize ? (
                <>
                  체형으로는 {pick}지만, 비슷한 분들은 <b className="text-ink">{s.bestSize}</b>가 잘 맞았대요.
                </>
              ) : (
                <>
                  비슷한 분들도 <b className="text-ink">{s.bestSize}</b>가 잘 맞았대요.
                </>
              )}
            </p>
          )}
        </div>
      )}

      <ul className="mt-3 space-y-2">
        {shown.map((r) => (
          <li key={r.id} className="rounded-2xl border border-line p-3">
            <p className="text-[12px] text-mute tabular-nums">
              {r.height}cm · {r.weight}kg · <span className="text-ink">{r.size} 구매</span> · {FIT_LABEL[r.fit]}
            </p>
            <p className="mt-0.5 text-[14px]">{r.text}</p>
          </li>
        ))}
      </ul>
      {list.length > 3 && (
        <button type="button" onClick={() => setMore((m) => !m)} className="mt-2 min-h-11 text-[13px] font-semibold text-ac" aria-expanded={more}>
          {more ? "접기" : `후기 더 보기 (${Math.min(8, list.length) - 3}개)`}
        </button>
      )}
    </section>
  );
}
