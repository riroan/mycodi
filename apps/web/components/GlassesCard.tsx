"use client";
import { useState } from "react";
import { FACE_LABEL, FRAME_COLORS, FRAME_INFO, TONE_INFO, framePicks, frameProducts, type FrameShape } from "@mycodi/engine";
import { Card } from "@/components/ui";
import { useHair, useProfile } from "@/lib/data";
import { musinsaSearchUrl } from "@/lib/shop-types";

/** 왼쪽 렌즈 모양 (가운데 32,22). 오른쪽은 좌우 반전 */
function Lens({ shape }: { shape: FrameShape }) {
  switch (shape) {
    case "round":
      return <circle cx={32} cy={22} r={15} />;
    case "boston":
      return <path d="M15 11 Q32 6 49 11 Q51 25 41 34 Q32 39 23 34 Q13 25 15 11Z" />;
    case "wellington":
      return <rect x={15} y={8} width={34} height={27} rx={7} />;
    case "square":
      return <rect x={14} y={10} width={36} height={23} rx={2} />;
    case "browline":
      return (
        <>
          <rect x={15} y={10} width={34} height={24} rx={8} strokeWidth={1.2} />
          <path d="M14 14 Q14 9 22 9 L48 9 Q51 9 51 14" strokeWidth={5} strokeLinecap="round" />
        </>
      );
    case "aviator":
      return <path d="M13 10 L51 10 Q53 27 41 36 Q32 41 23 36 Q11 27 13 10Z" />;
    case "rimless":
      return <rect x={15} y={9} width={34} height={25} rx={9} strokeOpacity={0.35} strokeDasharray="0" />;
  }
}

export function FrameArt({ shape, className = "" }: { shape: FrameShape; className?: string }) {
  return (
    <svg viewBox="0 0 120 44" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinejoin="round">
      <Lens shape={shape} />
      <g transform="translate(120 0) scale(-1 1)">
        <Lens shape={shape} />
      </g>
      <path d="M50 17 Q60 12 70 17" strokeWidth={2} />
      <path d="M13 14 L4 12 M107 14 L116 12" strokeWidth={2} />
    </svg>
  );
}

/** 얼굴형·퍼스널 컬러로 안경테 고르기 */
export function GlassesCard({ className = "" }: { className?: string }) {
  const [hair] = useHair();
  const [me] = useProfile();
  const { picks, avoid, why } = framePicks(hair.face);
  const [sel, setSel] = useState<FrameShape | null>(null);
  const cur = sel ?? picks[0]!.shape;
  const colors = me.tone ? FRAME_COLORS[me.tone] : undefined;
  const products = frameProducts(hair.face, me.tone).filter((p) => p.shape === cur);
  const q = `${FRAME_INFO[cur].label} 안경${colors ? ` ${colors.good[0]}` : ""}`;

  return (
    <Card className={className}>
      <h2 className="text-[17px] font-bold">안경테 고르기</h2>
      <p className="mt-1 text-[14px]">
        <b className="font-semibold">{FACE_LABEL[hair.face]}</b> 얼굴 · {why}
      </p>

      <div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label="추천 안경테 모양">
        {picks.map((p, i) => (
          <button
            key={p.shape}
            onClick={() => setSel(p.shape)}
            aria-pressed={cur === p.shape}
            className={`rounded-2xl border p-2 text-center ${cur === p.shape ? "border-ac bg-acbg" : "border-line hover:bg-panel"}`}
          >
            <FrameArt shape={p.shape} className={`mx-auto h-8 w-full ${cur === p.shape ? "text-ac" : "text-ink"}`} />
            <span className="mt-1 block text-[13px] font-semibold">
              {p.label}
              {i === 0 && <span className="ml-1 text-[11px] font-normal text-mute">1순위</span>}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-[13px] text-mute">{FRAME_INFO[cur].what}</p>

      <dl className="mt-3 space-y-1.5 text-[13px]">
        {avoid.length > 0 && (
          <div className="flex gap-2">
            <dt className="w-14 shrink-0 text-mute">피할 모양</dt>
            <dd>{avoid.map((a) => FRAME_INFO[a].label).join(", ")}</dd>
          </div>
        )}
        <div className="flex gap-2">
          <dt className="w-14 shrink-0 text-mute">테 색</dt>
          <dd>
            {colors ? (
              <>
                {TONE_INFO[me.tone!].label}: <b className="font-semibold">{colors.good.join(", ")}</b>
                <span className="text-mute"> · 피하기 {colors.avoid.join(", ")}</span>
              </>
            ) : (
              <span className="text-mute">퍼스널 컬러를 정하면 테 색도 골라 드려요 (피부 탭)</span>
            )}
          </dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-14 shrink-0 text-mute">크기</dt>
          <dd>테 가로 폭이 광대 끝과 비슷하게, 눈동자가 렌즈 가운데보다 살짝 안쪽에</dd>
        </div>
      </dl>

      {products.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-[12px] text-mute">예시 상품이에요. 실제 판매 상품이 아닌 가상 데이터입니다.</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {products.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-2xl bg-panel p-3">
                <FrameArt shape={p.shape} className="h-6 w-14 shrink-0 text-ink" />
                <div className="min-w-0 flex-1 text-[13px]">
                  <p className="truncate font-semibold">
                    {p.brand} {p.name}
                  </p>
                  <p className="text-mute">
                    {p.color} · {p.material} · {p.lens}mm
                    {p.toneOk && <span className="ml-1 font-semibold text-ac">내 톤</span>}
                  </p>
                </div>
                <span className="shrink-0 text-[13px] font-semibold tabular-nums">{p.price.toLocaleString()}원</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <a href={musinsaSearchUrl(q)} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-9 items-center text-[13px] font-semibold text-ac">
        무신사에서 “{q}” 찾아보기 ›
      </a>
    </Card>
  );
}
