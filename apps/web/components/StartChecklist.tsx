"use client";
import Link from "next/link";
import { Card } from "@/components/ui";
import { useBodyLog, useCloset, useGoals, useLiftLog, useMorningOn, useProfile, useSleepLog, useWearLog } from "@/lib/data";
import { useStored } from "@/lib/store";

/** 처음 쓰는 사람에게 해 볼 만한 것 6가지. 다 하거나 닫으면 사라진다 */
export function StartChecklist({ className = "" }: { className?: string }) {
  const [closet, , r1] = useCloset();
  const [wear, , r2] = useWearLog();
  const [profile, , r3] = useProfile();
  const [body, , r4] = useBodyLog();
  const [lifts, , r5] = useLiftLog();
  const [sleep, , r6] = useSleepLog();
  const [goals, , r7] = useGoals();
  const [morningOn, , r8] = useMorningOn();
  const [hidden, setHidden, r9] = useStored<boolean>("startHidden", false);
  if (!(r1 && r2 && r3 && r4 && r5 && r6 && r7 && r8 && r9) || hidden) return null;

  const steps = [
    { done: closet.some((i) => !i.id.startsWith("s-")), label: "내 옷 한 벌 등록", href: "/closet?add=1" },
    { done: Object.keys(wear).length > 0, label: "오늘 입은 옷 기록", href: "/today" },
    { done: !!profile.tone, label: "퍼스널 컬러 체크", href: "/me" },
    { done: Object.keys(body).length > 0 || Object.keys(lifts).length > 0, label: "몸무게나 운동 한 번 기록", href: "/care/body" },
    { done: Object.keys(sleep).length > 0 || morningOn, label: "수면 기록이나 아침 준비 켜기", href: "/care/routine" },
    { done: goals.length > 0, label: "목표 하나 세우기", href: "/care/body" },
  ];
  const n = steps.filter((s) => s.done).length;
  if (n === steps.length) return null;

  return (
    <Card className={className}>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <h2 className="text-[1.0625rem] font-bold">
          시작하기 <span className="text-[0.875rem] font-normal text-mute tabular-nums">{n}/{steps.length}</span>
        </h2>
        <button onClick={() => setHidden(true)} className="min-h-9 text-[0.8125rem] text-mute">
          그만 보기
        </button>
      </div>
      <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-panel" aria-hidden>
        <div className="h-full rounded-full bg-ac" style={{ width: `${(n / steps.length) * 100}%` }} />
      </div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 sm:gap-x-4 lg:grid-cols-1">
        {steps.map((s) => (
          <li key={s.label}>
            <Link href={s.href} className={`flex min-h-11 items-center gap-2.5 text-[0.875rem] ${s.done ? "text-mute line-through" : ""}`}>
              <span className={`grid size-5 shrink-0 place-items-center rounded-full text-[0.6875rem] ${s.done ? "bg-ink text-bg" : "border border-line"}`} aria-hidden>
                {s.done ? "✓" : ""}
              </span>
              {s.label}
              {s.done && <span className="sr-only">(했음)</span>}
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
