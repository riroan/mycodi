/**
 * 사이즈 후기. 무신사 후기(키·몸무게·구매 사이즈·사이즈 평가)를 받아 "나와 비슷한 체형은 뭘 샀나"를 정리한다.
 * 후기 API가 없어 예시 상품은 정해진 규칙으로 후기를 만든다(같은 상품이면 늘 같은 후기).
 */
import type { CatalogProduct } from "./catalog";
import { recommendSize } from "./size";

export type FitFeel = "small" | "ok" | "large";

export interface SizeReview {
  id: string;
  height: number;
  weight: number;
  size: string;
  fit: FitFeel;
  text: string;
}

export const FIT_LABEL: Record<FitFeel, string> = { small: "작아요", ok: "딱 맞아요", large: "커요" };

function rng(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  let s = h >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SHOE = ["250", "260", "270", "280", "290"];

const TEXT: Record<FitFeel, string[]> = {
  small: ["생각보다 작게 나왔어요. 한 치수 크게 가세요.", "어깨가 살짝 끼어요.", "기장이 조금 짧아요.", "정사이즈보다 타이트해요."],
  ok: ["정사이즈로 딱 맞아요.", "평소 입던 사이즈 그대로 샀는데 좋아요.", "핏이 예쁘게 떨어져요.", "어깨·기장 모두 적당해요.", "생각한 그대로예요."],
  large: ["넉넉하게 나왔어요. 한 치수 작게 가도 돼요.", "기장이 길어요.", "품이 커서 오버핏으로 입어요.", "소매가 조금 길어요."],
};

/** 상품마다 정해진 "사이즈 성향": -1 작게 나옴, 0 정사이즈, +1 크게 나옴 */
export function sizeBias(p: Pick<CatalogProduct, "id" | "detail">): -1 | 0 | 1 {
  if (/오버|박시/.test(p.detail)) return 1;
  const r = rng(p.id + ":bias")();
  return r < 0.25 ? -1 : r < 0.75 ? 0 : 1;
}

function idealIndex(p: CatalogProduct, h: number, w: number): { sizes: string[]; i: number } {
  if (p.category === "shoes") {
    const i = Math.max(0, Math.min(SHOE.length - 1, Math.round((h - 163) / 6)));
    return { sizes: SHOE, i };
  }
  const rec = recommendSize(p, { height: h, weight: w })!;
  return { sizes: rec.sizes, i: Math.max(0, rec.sizes.indexOf(rec.pick)) };
}

/** 예시 사이즈 후기 n개 */
export function sampleSizeReviews(p: CatalogProduct, n = 36): SizeReview[] {
  const r = rng(p.id + ":reviews");
  const bias = sizeBias(p);
  const gauss = () => (r() + r() + r() - 1.5) * 2; // 대략 표준정규
  const out: SizeReview[] = [];
  for (let k = 0; k < n; k++) {
    const height = Math.round(174 + gauss() * 6);
    const weight = Math.round(70 + gauss() * 9 + (height - 174) * 0.5);
    const { sizes, i } = idealIndex(p, height, weight);
    // 사이즈 성향을 아는 사람은 미리 올리거나 내려 산다
    const knows = r() < 0.4;
    const target = Math.max(0, Math.min(sizes.length - 1, i + (knows ? -bias : 0)));
    const j = r();
    const chosen = Math.max(0, Math.min(sizes.length - 1, target + (j < 0.15 ? -1 : j > 0.85 ? 1 : 0)));
    // 실제 맞는 사이즈: 정사이즈(i)에서 성향만큼 밀린 것
    const fitIdx = i - bias;
    const fit: FitFeel = chosen < fitIdx ? "small" : chosen > fitIdx ? "large" : "ok";
    const pool = TEXT[fit];
    out.push({ id: `${p.id}-r${k}`, height, weight, size: sizes[chosen]!, fit, text: pool[Math.floor(r() * pool.length)]! });
  }
  return out;
}

export interface SizeReviewSummary {
  total: number;
  share: Record<FitFeel, number>;
  /** "정사이즈예요" 같은 한 줄 */
  verdict: string;
  /** 비슷한 체형 후기 (가까운 순) */
  similar: SizeReview[];
  /** 비슷한 체형이 산 사이즈별 수, 많은 순 */
  bySize: { size: string; n: number; ok: number }[];
  /** 비슷한 체형에서 "딱 맞아요"가 가장 많은 사이즈 */
  bestSize?: string;
}

export function summarizeSizeReviews(reviews: SizeReview[], body?: { height?: number; weight?: number }): SizeReviewSummary {
  const total = reviews.length;
  const share: Record<FitFeel, number> = { small: 0, ok: 0, large: 0 };
  for (const r of reviews) share[r.fit]++;
  for (const k of Object.keys(share) as FitFeel[]) share[k] = total ? share[k] / total : 0;
  const verdict =
    total === 0
      ? "아직 후기가 없어요"
      : share.small - share.large > 0.15
        ? "작게 나왔어요. 한 치수 크게 고르는 분이 많아요"
        : share.large - share.small > 0.15
          ? "크게 나왔어요. 정사이즈나 한 치수 작게도 괜찮아요"
          : "정사이즈로 나왔어요";

  let similar: SizeReview[] = [];
  if (body?.height && body.weight) {
    const d = (r: SizeReview) => Math.abs(r.height - body.height!) / 5 + Math.abs(r.weight - body.weight!) / 6;
    const sorted = [...reviews].sort((a, b) => d(a) - d(b));
    const close = sorted.filter((r) => d(r) <= 1.6);
    similar = close.length >= 3 ? close : sorted.slice(0, 5);
  }
  const m = new Map<string, { n: number; ok: number }>();
  for (const r of similar) {
    const e = m.get(r.size) ?? { n: 0, ok: 0 };
    e.n++;
    if (r.fit === "ok") e.ok++;
    m.set(r.size, e);
  }
  const bySize = [...m].map(([size, e]) => ({ size, ...e })).sort((a, b) => b.n - a.n || b.ok - a.ok);
  const best = [...bySize].sort((a, b) => b.ok - a.ok || b.n - a.n)[0];
  return { total, share, verdict, similar, bySize, bestSize: best && best.ok > 0 ? best.size : undefined };
}
