"use client";
import { useState } from "react";
import { CARE_GROUP, CARE_SYMBOLS, carePlan, type CareGroup, type CareSymbol } from "@mycodi/engine";

/** 세탁 기호 그림 (36×36) */
export function CareIcon({ s, className = "" }: { s: CareSymbol; className?: string }) {
  const d = s.draw;
  const dots = (n: number, cx: number, cy: number) => Array.from({ length: n }, (_, i) => <circle key={i} cx={cx + (i - (n - 1) / 2) * 5} cy={cy} r={1.6} fill="currentColor" stroke="none" />);
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round">
      {s.group === "wash" && (
        <>
          <path d="M4 11 L8 27 H28 L32 11" />
          <path d="M4 11 q3.5 -3 7 0 t7 0 t7 0 t7 0" />
          {d.temp && (
            <text x={18} y={23} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="currentColor" stroke="none">
              {d.temp}
            </text>
          )}
          {d.hand && <path d="M14 23 v-6 M16.5 23 v-7 M19 23 v-6.5 M21.5 23 v-5 M12 20 l2 3 h8" strokeWidth={1.4} />}
          {d.bars && <path d="M8 30.5 H28" />}
          {d.bars === 2 && <path d="M8 33.5 H28" />}
        </>
      )}
      {s.group === "bleach" && (
        <>
          <path d="M18 5 L32 30 H4 Z" />
          {d.variant === "lines" && <path d="M14 26 L20 14 M19 26 L24 17" />}
        </>
      )}
      {s.group === "dry" && (
        <>
          <rect x={5} y={5} width={26} height={26} rx={1.5} />
          {d.variant === "tumble" && <circle cx={18} cy={18} r={9} />}
          {d.variant === "tumble" && d.dots && dots(d.dots, 18, 18)}
          {d.variant === "line" && <path d="M9 9 Q18 16 27 9" />}
          {d.variant === "flat" && <path d="M10 18 H26" />}
          {d.variant === "shade" && <path d="M5 13 L13 5 M5 19 L19 5" />}
        </>
      )}
      {s.group === "iron" && (
        <>
          <path d="M5 27 H31 L29 15 Q28 11 23 11 H12 Q8 11 7 17 Z" />
          {d.dots && dots(d.dots, 18, 21)}
        </>
      )}
      {s.group === "pro" && (
        <>
          <circle cx={18} cy={18} r={12} />
          {d.letter && (
            <text x={18} y={22.5} textAnchor="middle" fontSize={12} fontWeight={700} fill="currentColor" stroke="none">
              {d.letter}
            </text>
          )}
        </>
      )}
      {d.x && <path d="M5 5 L31 31 M31 5 L5 31" strokeWidth={1.8} />}
    </svg>
  );
}

const GROUPS = Object.keys(CARE_GROUP) as CareGroup[];
/** 같은 묶음 안에서는 하나만. 건조는 건조기/자연건조를 따로 */
const slot = (s: CareSymbol) => (s.group === "dry" ? (s.draw.variant === "tumble" ? "dry-t" : s.draw.variant === "shade" ? "dry-s" : "dry-n") : s.group);

/** 라벨에 있는 기호를 누르면 뜻과 세탁 방법을 알려준다 */
export function CareLabel() {
  const [sel, setSel] = useState<string[]>([]);
  const toggle = (s: CareSymbol) =>
    setSel((cur) => (cur.includes(s.key) ? cur.filter((k) => k !== s.key) : [...cur.filter((k) => slot(CARE_SYMBOLS.find((x) => x.key === k)!) !== slot(s)), s.key]));
  const plan = carePlan(sel);

  return (
    <div className="space-y-4">
      <p className="text-[13px] text-mute">옷 안쪽 라벨에 있는 기호를 눌러 보세요.</p>
      {GROUPS.map((g) => (
        <section key={g}>
          <h3 className="mb-1.5 text-[14px] font-semibold">{CARE_GROUP[g]}</h3>
          <div className="flex flex-wrap gap-1.5">
            {CARE_SYMBOLS.filter((s) => s.group === g).map((s) => {
              const on = sel.includes(s.key);
              return (
                <button
                  key={s.key}
                  onClick={() => toggle(s)}
                  aria-pressed={on}
                  className={`flex w-[4.6rem] flex-col items-center gap-1 rounded-2xl border px-1 py-2 ${on ? "border-ac bg-acbg text-ac" : "border-line hover:bg-panel"}`}
                >
                  <CareIcon s={s} className="size-8" />
                  <span className={`text-center text-[11px] leading-tight ${on ? "font-semibold" : ""}`}>{s.label}</span>
                </button>
              );
            })}
          </div>
        </section>
      ))}

      <div className="sticky bottom-0 rounded-2xl bg-ink p-4 text-bg" aria-live="polite">
        <p className="text-[12px] opacity-70">이렇게 빨면 돼요</p>
        <p className="text-[15px] font-bold">{plan.course}</p>
        {plan.warn.length > 0 && <p className="mt-1 text-[13px] font-semibold">{plan.warn.join(" · ")}</p>}
        {plan.lines.length > 0 && (
          <ul className="mt-2 space-y-0.5 text-[12px] opacity-80">
            {plan.lines.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
