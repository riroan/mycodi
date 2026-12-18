"use client";
import { useState } from "react";
import { formGuide } from "@mycodi/engine";

/** 접었다 펴는 자세 가이드 */
export function FormGuideBox({ name, defaultOpen = false }: { name: string; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const g = formGuide(name);
  return (
    <div className="mt-3 rounded-2xl border border-line">
      <button type="button" className="flex min-h-11 w-full items-center justify-between gap-2 px-3.5 text-left" aria-expanded={open} onClick={() => setOpen((x) => !x)}>
        <span className="text-[0.875rem] font-semibold">
          자세 보기 <span className="font-normal text-mute">{g.pattern}{g.muscles.length ? ` · ${g.muscles.join("·")}` : ""}</span>
        </span>
        <svg viewBox="0 0 24 24" className={`size-4 shrink-0 transition ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div className="space-y-2.5 px-3.5 pb-3.5 text-[0.875rem]">
          <ol className="space-y-1">
            {g.cues.map((c, i) => (
              <li key={c} className="flex gap-2">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-acbg text-[0.75rem] font-bold text-ac tabular-nums">{i + 1}</span>
                <span>{c}</span>
              </li>
            ))}
          </ol>
          <div>
            <p className="text-[0.75rem] font-semibold text-mute">이러면 안 돼요</p>
            <ul className="mt-0.5 space-y-0.5">
              {g.mistakes.map((m) => (
                <li key={m} className="text-mute">
                  · {m}
                </li>
              ))}
            </ul>
          </div>
          <p>
            <span className="text-[0.75rem] font-semibold text-mute">호흡 </span>
            {g.breath}
          </p>
          <a href={g.video} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center text-[0.8125rem] font-semibold text-ac">
            유튜브에서 자세 영상 찾기 ↗
          </a>
        </div>
      )}
    </div>
  );
}
