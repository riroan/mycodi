"use client";
import { useState } from "react";
import { HEM_INFO, hemAdvice, type HemBreak, type Item } from "@mycodi/engine";
import { Chip } from "@/components/ui";
import { useCloset, useProfile } from "@/lib/data";

const HEM_Y: Record<HemBreak, number> = { crop: 37, none: 46, half: 50, full: 55 };
const SHOE_LABEL: Record<string, string> = { sneakers: "스니커즈", running: "러닝화", loafers: "로퍼", derby: "더비·구두", boots: "부츠" };

/** 옆에서 본 바짓단과 신발 */
export function HemArt({ b, on, className = "" }: { b: HemBreak; on?: boolean; className?: string }) {
  const y = HEM_Y[b];
  return (
    <svg viewBox="0 0 60 68" className={className} aria-hidden>
      {/* 발목 */}
      <rect x={21} y={20} width={14} height={32} rx={4} fill="#e6c4a2" />
      {/* 신발 */}
      <path d="M8 62 Q8 53 20 51 L33 49 Q50 50 54 59 L54 64 H8 Z" className="fill-ink/80" />
      {/* 바지 */}
      <path
        d={b === "full" ? `M15 0 H41 L42 ${y - 6} Q34 ${y - 2} 44 ${y} L12 ${y + 1} Q16 ${y - 4} 14 ${y - 8} Z` : b === "half" ? `M15 0 H41 L42 ${y - 3} Q36 ${y - 1} 43 ${y} L13 ${y} Z` : `M15 0 H41 L41 ${y} H15 Z`}
        className={on ? "fill-ac" : "fill-mute"}
      />
      {(b === "half" || b === "full") && <path d={`M20 ${y - 7} Q28 ${y - 3} 36 ${y - 6}`} fill="none" className="stroke-bg/70" strokeWidth={1} />}
    </svg>
  );
}

const BREAKS = Object.keys(HEM_INFO) as HemBreak[];

/** 바지 상세 안: 신발별 추천 기장과 수선집에 할 말 */
export function HemGuide({ item, className = "" }: { item: Item; className?: string }) {
  const [closet] = useCloset();
  const [me] = useProfile();
  const shoeSubs = [...new Set(closet.filter((i) => i.category === "shoes" && !i.stored).map((i) => i.sub))].filter((s) => SHOE_LABEL[s]);
  const opts = shoeSubs.length ? shoeSubs : ["sneakers", "loafers"];
  // 옷장을 늦게 읽어 오면 처음 고른 값이 목록에 없을 수 있다
  const [picked, setShoe] = useState<string | null>(null);
  const shoe = picked && opts.includes(picked) ? picked : opts[0]!;
  const a = hemAdvice(item, shoe, me.height);
  const info = HEM_INFO[a.pick];

  return (
    <section className={className}>
      <h4 className="font-bold">바지 기장</h4>
      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="같이 신을 신발">
        {opts.map((s) => (
          <Chip key={s} on={s === shoe} onClick={() => setShoe(s)}>
            {SHOE_LABEL[s]}
          </Chip>
        ))}
      </div>
      <ul className="mt-3 grid grid-cols-4 gap-1.5">
        {BREAKS.map((b) => (
          <li key={b} className={`rounded-2xl p-1.5 text-center ${b === a.pick ? "bg-acbg" : ""}`}>
            <HemArt b={b} on={b === a.pick} className="mx-auto h-14 w-12" />
            <span className={`block text-[0.6875rem] leading-tight ${b === a.pick ? "font-semibold text-ac" : b === a.alt ? "" : "text-mute"}`}>
              {HEM_INFO[b].label}
              {b === a.pick ? " 추천" : b === a.alt ? " 차선" : ""}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[0.8125rem]">
        <b className="font-semibold">{info.label}</b> · {info.where}
      </p>
      <p className="mt-1 text-[0.8125rem] text-mute">{a.why}</p>
      {a.roll && <p className="mt-1 text-[0.8125rem] text-mute">{a.roll}</p>}
      <p className="mt-2 rounded-2xl bg-panel p-3 text-[0.8125rem]">
        <span className="text-mute">수선집에서: </span>“{SHOE_LABEL[shoe]} 신고 {info.tell}”
      </p>
    </section>
  );
}
