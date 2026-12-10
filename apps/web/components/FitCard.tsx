"use client";
import { fitGuide, latestWeight } from "@mycodi/engine";
import { Card } from "@/components/ui";
import { useBodyLog, useProfile } from "@/lib/data";

/** 키·몸무게로 어울리는 핏 */
export function FitCard({ className = "" }: { className?: string }) {
  const [p] = useProfile();
  const [body] = useBodyLog();
  const g = fitGuide(p.height, latestWeight(body, p.weight));
  if (!g) return null;
  const rows: [string, string][] = [
    ["상의", g.fit.top],
    ["하의", g.fit.bottom],
    ["아우터", g.fit.outer],
  ];
  return (
    <Card className={className}>
      <h2 className="font-bold">
        내 핏 가이드 <span className="text-[14px] font-normal text-mute">· {g.label}</span>
      </h2>
      <dl className="mt-3 divide-y divide-line rounded-2xl bg-panel px-3.5">
        {rows.map(([k, v]) => (
          <div key={k} className="flex gap-3 py-2.5 text-[14px]">
            <dt className="w-12 shrink-0 text-mute">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <ul className="mt-3 space-y-1.5 text-[13px]">
        {g.tips.map((t) => (
          <li key={t} className="flex gap-2">
            <span className="mt-[7px] size-1 shrink-0 rounded-full bg-mute" aria-hidden />
            {t}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[12px] text-mute">키와 최근 몸무게 기준이에요. 몸무게를 기록하면 따라 바뀌어요.</p>
    </Card>
  );
}
