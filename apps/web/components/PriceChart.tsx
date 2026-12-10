"use client";
import type { PriceInsight, PricePoint } from "@mycodi/engine";

const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

/** 최근 가격 흐름 (계단선) + 최저·최고와 지금 살지 한 줄 */
export function PriceChart({ points, insight, sample }: { points: PricePoint[]; insight: PriceInsight; sample: boolean }) {
  const W = 320;
  const H = 72;
  const lo = insight.low;
  const hi = insight.high === lo ? lo + 1 : insight.high;
  const x = (i: number) => (i / Math.max(1, points.length - 1)) * W;
  const y = (v: number) => 6 + (1 - (v - lo) / (hi - lo)) * (H - 12);
  // 가격은 하루 단위로 바뀌니 계단선
  let d = `M0 ${y(points[0]!.price)}`;
  points.forEach((p, i) => {
    if (i === 0) return;
    d += ` H${x(i)} V${y(p.price)}`;
  });
  const last = points[points.length - 1]!;
  const tone = insight.verdict === "lowest" || insight.verdict === "good" ? "text-ac" : "text-ink";
  return (
    <section>
      <h4 className="mb-1 font-bold">
        가격 흐름 <span className="text-[12px] font-normal text-mute">최근 {points.length}일{sample ? " · 예시 가격 기록" : " · 내가 본 가격"}</span>
      </h4>
      <p className={`mb-2 text-[14px] font-semibold ${tone}`}>{insight.text}</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-[72px] w-full overflow-visible" role="img" aria-label={`최근 ${points.length}일 가격: 최저 ${won(insight.low)}, 최고 ${won(insight.high)}, 지금 ${won(insight.now)}`}>
        <line x1="0" x2={W} y1={y(lo)} y2={y(lo)} className="stroke-line" strokeDasharray="3 3" />
        <path d={d} fill="none" strokeWidth="2" strokeLinejoin="round" className="stroke-ac" />
        <circle cx={x(points.length - 1)} cy={y(last.price)} r="4" className="fill-ac stroke-card" strokeWidth="2" />
      </svg>
      <div className="mt-1 flex justify-between text-[12px] text-mute tabular-nums">
        <span>최저 {won(insight.low)}</span>
        <span>평균 {won(insight.avg)}</span>
        <span>최고 {won(insight.high)}</span>
      </div>
      {insight.sinceWish !== undefined && insight.sinceWish !== 0 && (
        <p className="mt-1.5 text-[13px] tabular-nums">
          찜한 뒤 <b className={insight.sinceWish < 0 ? "text-ac" : ""}>{insight.sinceWish > 0 ? `+${insight.sinceWish}` : `−${Math.abs(insight.sinceWish)}`}%</b>
        </p>
      )}
    </section>
  );
}
