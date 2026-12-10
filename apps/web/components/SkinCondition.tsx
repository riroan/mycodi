"use client";
import { useSkinLog } from "@/lib/data";
import { todayStr } from "@/lib/store";

export const COND = [
  { v: 1, label: "나쁨" },
  { v: 2, label: "별로" },
  { v: 3, label: "보통" },
  { v: 4, label: "좋음" },
  { v: 5, label: "최고" },
] as const;

const TAGS = ["트러블", "건조", "번들거림", "붉은기", "각질"];

/** 오늘 피부 상태 1~5와 고민 태그. compact면 점수만. */
export function SkinCondition({ compact = false }: { compact?: boolean }) {
  const [log, setLog] = useSkinLog();
  const today = todayStr();
  const t = log[today] ?? {};
  const set = (patch: Partial<typeof t>) => setLog((l) => ({ ...l, [today]: { ...(l[today] ?? {}), ...patch } }));

  return (
    <div>
      {!compact && <p className="mb-2 text-[13px] text-mute">아침 거울 보고 한 번 눌러 두면, 잠·스킨케어와의 관계를 찾아 드려요.</p>}
      <div className="flex gap-1.5" role="group" aria-label="오늘 피부 상태">
        {COND.map((c) => {
          const on = t.cond === c.v;
          return (
            <button
              key={c.v}
              onClick={() => set({ cond: on ? undefined : c.v })}
              aria-pressed={on}
              className={`flex min-h-12 flex-1 flex-col items-center justify-center rounded-xl text-[12px] transition ${on ? "bg-ink text-bg" : "bg-panel hover:bg-line/60"}`}
            >
              <span className={`text-[16px] font-semibold tabular-nums ${on ? "" : "text-mute"}`}>{c.v}</span>
              {!compact && <span className={on ? "" : "text-mute"}>{c.label}</span>}
            </button>
          );
        })}
      </div>
      {!compact && (
        <ul className="mt-2.5 flex flex-wrap gap-1.5">
          {TAGS.map((tag) => {
            const on = t.tags?.includes(tag) ?? false;
            return (
              <li key={tag}>
                <button
                  onClick={() => set({ tags: on ? t.tags!.filter((x) => x !== tag) : [...(t.tags ?? []), tag] })}
                  aria-pressed={on}
                  className={`min-h-9 rounded-full px-3 text-[13px] ${on ? "bg-acbg font-semibold text-ac" : "bg-panel"}`}
                >
                  {tag}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
