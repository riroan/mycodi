"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { STRETCH_ROUTINES, expandSteps, routineSeconds, type StretchRoutine } from "@mycodi/engine";
import { Button, Card, Sheet } from "@/components/ui";
import { addDays, todayStr } from "@/lib/store";
import { useStretchLog } from "@/lib/data";

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, Math.ceil(s % 60))).padStart(2, "0")}`;

function beep(ctx: AudioContext | null, freq = 880, ms = 140) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + ms / 1000);
  o.connect(g).connect(ctx.destination);
  o.start();
  o.stop(ctx.currentTime + ms / 1000 + 0.02);
}

/** 스트레칭을 한 단계씩 시간 맞춰 안내 */
function Player({ routine, onDone }: { routine: StretchRoutine; onDone: () => void }) {
  const steps = useMemo(() => expandSteps(routine), [routine]);
  const [idx, setIdx] = useState(0);
  const [left, setLeft] = useState(steps[0]!.sec);
  const [paused, setPaused] = useState(false);
  const [finished, setFinished] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const endAt = useRef(Date.now() + steps[0]!.sec * 1000);

  useEffect(() => {
    try {
      audio.current = new AudioContext();
    } catch {
      audio.current = null;
    }
    return () => void audio.current?.close();
  }, []);

  const go = (i: number) => {
    if (i >= steps.length) {
      setFinished(true);
      beep(audio.current, 660, 220);
      navigator.vibrate?.([120, 80, 120]);
      onDone();
      return;
    }
    const n = Math.max(0, i);
    setIdx(n);
    setLeft(steps[n]!.sec);
    endAt.current = Date.now() + steps[n]!.sec * 1000;
    beep(audio.current);
    navigator.vibrate?.(150);
  };

  useEffect(() => {
    if (paused || finished) return;
    const t = setInterval(() => {
      const l = (endAt.current - Date.now()) / 1000;
      if (l <= 0) go(idx + 1);
      else setLeft(l);
    }, 200);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, paused, finished]);

  const toggle = () => {
    if (paused) endAt.current = Date.now() + left * 1000;
    setPaused(!paused);
    void audio.current?.resume();
  };

  if (finished)
    return (
      <div className="py-6 text-center">
        <p className="text-[2.5rem]" aria-hidden>
          ✓
        </p>
        <p className="text-[1.25rem] font-bold">끝! 수고했어요</p>
        <p className="mt-1 text-[0.875rem] text-mute">
          {routine.title} · {Math.round(routineSeconds(routine) / 60)}분
        </p>
      </div>
    );

  const s = steps[idx]!;
  const next = steps[idx + 1];
  const R = 88;
  const C = 2 * Math.PI * R;
  return (
    <div>
      <div className="flex gap-1" aria-hidden>
        {steps.map((_, i) => (
          <span key={i} className={`h-1 flex-1 rounded-full ${i < idx ? "bg-ac" : i === idx ? "bg-ink" : "bg-panel"}`} />
        ))}
      </div>
      <div className="mt-5 flex flex-col items-center text-center">
        <div className="relative size-52">
          <svg viewBox="0 0 200 200" className="size-full -rotate-90" aria-hidden>
            <circle cx="100" cy="100" r={R} fill="none" strokeWidth="10" className="stroke-panel" />
            <circle
              cx="100"
              cy="100"
              r={R}
              fill="none"
              strokeWidth="10"
              strokeLinecap="round"
              className="stroke-ac transition-[stroke-dashoffset] duration-200 ease-linear"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - left / s.sec)}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[2.75rem] font-semibold tabular-nums leading-none" role="timer" aria-live="off">
              {Math.ceil(left)}
            </span>
            <span className="mt-1 text-[0.8125rem] text-mute">초</span>
          </div>
        </div>
        <p className="mt-4 text-[0.8125rem] text-mute tabular-nums">
          {idx + 1} / {steps.length}
        </p>
        <h3 className="text-[1.375rem] font-bold" aria-live="polite">
          {s.name}
          {s.side && <span className="ml-1.5 text-ac">{s.side}</span>}
        </h3>
        <p className="mt-1 max-w-sm text-[0.9375rem] leading-snug">{s.cue}</p>
        <p className="mt-3 h-5 text-[0.8125rem] text-mute">{next ? `다음: ${next.name}${next.side ? ` ${next.side}` : ""}` : "마지막 동작"}</p>
      </div>
      <div className="mt-5 grid grid-cols-[1fr_1.4fr_1fr] gap-2">
        <Button variant="ghost" onClick={() => go(idx - 1)} disabled={idx === 0}>
          이전
        </Button>
        <Button variant={paused ? "accent" : "primary"} onClick={toggle}>
          {paused ? "계속" : "잠깐 멈춤"}
        </Button>
        <Button variant="ghost" onClick={() => go(idx + 1)}>
          다음
        </Button>
      </div>
    </div>
  );
}

/** 스트레칭 루틴 고르기 카드 + 재생 시트 */
export function StretchCard({ className = "", hint }: { className?: string; hint?: string }) {
  const [open, setOpen] = useState<StretchRoutine | null>(null);
  const [log, setLog] = useStretchLog();
  const today = todayStr();
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, -i));
  const weekCount = week.reduce((a, d) => a + (log[d]?.length ?? 0), 0);
  return (
    <Card className={className}>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <h2 className="text-[1.0625rem] font-bold">스트레칭</h2>
        {weekCount > 0 && <span className="text-[0.75rem] text-mute tabular-nums">최근 7일 {weekCount}번</span>}
      </div>
      <p className="mb-3 text-[0.8125rem] text-mute">{hint ?? "시간 맞춰 한 동작씩 안내해요. 소리와 진동으로 넘어가요."}</p>
      <ul className="space-y-2">
        {STRETCH_ROUTINES.map((r) => {
          const done = log[today]?.includes(r.key);
          return (
            <li key={r.key}>
              <button onClick={() => setOpen(r)} className="flex min-h-14 w-full items-center gap-3 rounded-2xl bg-panel px-3.5 py-2.5 text-left transition hover:bg-line/50">
                <span className={`grid size-9 shrink-0 place-items-center rounded-full ${done ? "bg-ac text-onac" : "bg-card"}`} aria-hidden>
                  {done ? (
                    "✓"
                  ) : (
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.9375rem] font-semibold">{r.title}</span>
                  <span className="block text-[0.75rem] text-mute">
                    {r.when} · {Math.round(routineSeconds(r) / 60)}분 · {r.steps.length}동작{r.steps.some((s) => s.sides) ? " (양쪽)" : ""}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <Sheet open={open !== null} onClose={() => setOpen(null)} title={open?.title ?? ""}>
        {open && (
          <Player
            key={open.key}
            routine={open}
            onDone={() => setLog((l) => ({ ...l, [today]: [...new Set([...(l[today] ?? []), open.key])] }))}
          />
        )}
      </Sheet>
    </Card>
  );
}
