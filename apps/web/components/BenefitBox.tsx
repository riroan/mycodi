"use client";
import { GRADES, benefitPrice, sampleCoupons } from "@mycodi/engine";
import { useShopGrade } from "@/lib/data";

const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

/** 할인가에 등급 할인·쿠폰을 더한 혜택가 (예시) */
export function BenefitBox({ id, brand, price }: { id: string; brand?: string; price: number }) {
  const [lv, setLv] = useShopGrade();
  const grade = GRADES.find((g) => g.lv === lv) ?? GRADES[0]!;
  const b = benefitPrice(price, grade, sampleCoupons(id, brand));
  const saved = price - b.final;
  return (
    <section className="rounded-2xl border border-line p-3" aria-labelledby="benefit-h">
      <div className="flex items-baseline justify-between gap-2">
        <h4 id="benefit-h" className="text-[14px] font-semibold">
          혜택가 <span className="text-[12px] font-normal text-mute">예시 혜택</span>
        </h4>
        <p className="text-[17px] font-bold tabular-nums">
          {won(b.final)}
          {saved > 0 && <span className="ml-1.5 text-[13px] font-semibold text-sale">−{won(saved)}</span>}
        </p>
      </div>
      {b.steps.length > 0 && (
        <ul className="mt-1 space-y-0.5 text-[13px] text-mute tabular-nums">
          {b.steps.map((s) => (
            <li key={s.label} className="flex justify-between gap-2">
              <span>{s.label}</span>
              <span>−{won(s.amount)}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-1 text-[13px] text-mute tabular-nums">적립 {won(b.points)} ({grade.points}%)</p>
      <div className="mt-2 flex gap-1" role="radiogroup" aria-label="내 회원 등급">
        {GRADES.map((g) => (
          <button
            key={g.lv}
            type="button"
            role="radio"
            aria-checked={g.lv === grade.lv}
            onClick={() => setLv(g.lv)}
            className={`min-h-9 flex-1 rounded-lg text-[12px] tabular-nums ${g.lv === grade.lv ? "bg-ink font-semibold text-bg" : "bg-panel"}`}
          >
            {g.label}
          </button>
        ))}
      </div>
    </section>
  );
}
