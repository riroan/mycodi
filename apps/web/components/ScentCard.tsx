"use client";
import { useState } from "react";
import { SCENT_LABEL, fragrancesFor, scentFor, type Tpo } from "@mycodi/engine";
import { BeautyList } from "@/components/Beauty";
import { Card } from "@/components/ui";

/** 오늘 기온·자리에 맞는 향 계열과 뿌리는 양 */
export function ScentCard({ temp, tpo, humidity, className = "" }: { temp: number; tpo: Tpo; humidity?: number; className?: string }) {
  const s = scentFor(temp, tpo, humidity);
  const [open, setOpen] = useState(false);
  return (
    <Card className={className}>
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-acbg text-ac" aria-hidden>
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 3h6M10 3v3h4V3M7 9a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2zM10 13h4" />
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[0.8125rem] text-mute">오늘의 향</p>
          {s.sprays === 0 ? (
            <p className="text-[0.9375rem] font-semibold">오늘은 쉬어요</p>
          ) : (
            <p className="text-[1rem] font-bold">
              {s.families.map((f) => SCENT_LABEL[f]).join(" · ")}
              <span className="block text-[0.875rem] font-normal text-mute">
                {s.sprays}번 · {s.where}
              </span>
            </p>
          )}
        </div>
        {s.sprays > 0 && (
          <button onClick={() => setOpen(!open)} aria-expanded={open} className="min-h-9 shrink-0 whitespace-nowrap rounded-full bg-panel px-3 text-[0.8125rem]">
            {open ? "접기" : "추천 향수"}
          </button>
        )}
      </div>
      {open && (
        <div className="mt-3">
          <BeautyList products={fragrancesFor(s.families)} grid />
        </div>
      )}
    </Card>
  );
}
