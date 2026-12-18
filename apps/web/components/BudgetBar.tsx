"use client";
import { useState } from "react";
import { budgetState, monthSpend } from "@mycodi/engine";
import { useCloset, useOrders, useShopBudget } from "@/lib/data";
import { todayStr } from "@/lib/store";

const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

/** 이번 달 옷값과 예산 */
export function useMonthBudget() {
  const [closet] = useCloset();
  const [orders] = useOrders();
  const [budget, setBudget] = useShopBudget();
  const spend = monthSpend(closet, orders, todayStr());
  return { spend, budget, setBudget, state: budgetState(budget, spend.total) };
}

export function BudgetBar({ className = "" }: { className?: string }) {
  const { spend, budget, setBudget, state } = useMonthBudget();
  const [edit, setEdit] = useState(false);
  const [draft, setDraft] = useState("");
  const m = Number(spend.month.slice(5));
  return (
    <div className={`rounded-2xl border border-line px-4 py-3 ${className}`}>
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-[0.875rem]">
          <span className="text-mute">{m}월 옷값 </span>
          <b className="tabular-nums">{won(spend.total)}</b>
          {budget > 0 && <span className="text-mute tabular-nums"> / {won(budget)}</span>}
        </p>
        <button onClick={() => (setDraft(budget ? String(budget / 10000) : ""), setEdit((v) => !v))} className="min-h-9 shrink-0 text-[0.8125rem] font-semibold text-ac">
          {budget > 0 ? "예산 바꾸기" : "예산 정하기"}
        </button>
      </div>
      {budget > 0 && (
        <>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-panel" aria-hidden>
            <div className={`h-full rounded-full ${state.over ? "bg-warn" : "bg-ac"}`} style={{ width: `${Math.min(100, state.pct)}%` }} />
          </div>
          <p className={`mt-1 text-[0.75rem] tabular-nums ${state.over ? "font-semibold text-warn" : "text-mute"}`}>
            {state.over ? `${won(-state.left)} 넘었어요` : `${won(state.left)} 남았어요 · ${state.pct}% 씀`}
          </p>
        </>
      )}
      {edit && (
        <form
          className="mt-2 flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const n = Math.round(Number(draft) * 10000);
            setBudget(Number.isFinite(n) && n > 0 ? n : 0);
            setEdit(false);
          }}
        >
          <label className="flex min-h-11 flex-1 items-center gap-1 rounded-xl border border-line bg-card px-3">
            <span className="sr-only">한 달 예산 (만원)</span>
            <input inputMode="numeric" autoFocus value={draft} onChange={(e) => setDraft(e.target.value.replace(/[^0-9]/g, "").slice(0, 4))} className="min-w-0 flex-1 bg-transparent text-[0.9375rem] tabular-nums outline-none" placeholder="30" />
            <span className="text-[0.8125rem] text-mute">만원</span>
          </label>
          <button className="min-h-11 rounded-xl bg-ink px-4 text-[0.875rem] font-semibold text-bg">저장</button>
        </form>
      )}
    </div>
  );
}
