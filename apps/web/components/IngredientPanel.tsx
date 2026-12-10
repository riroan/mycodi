"use client";
import { useState } from "react";
import { ACTIVE_LABEL, INGREDIENTS, SKIN_LABEL, analyzeIngredients, type SkinType } from "@mycodi/engine";

/** 전성분 풀이: 내 피부에 살펴볼 성분, 반가운 성분, 전체 목록 */
export function IngredientPanel({ ingredients, skin }: { ingredients: string[]; skin: SkinType }) {
  const r = analyzeIngredients(ingredients, skin, SKIN_LABEL[skin]);
  const [all, setAll] = useState(false);
  return (
    <div className="rounded-2xl bg-panel p-3">
      <p className={`text-[14px] font-semibold ${r.cautions.length ? "text-warn" : "text-ac"}`}>{r.verdict}</p>
      {r.cautions.length > 0 && (
        <ul className="mt-1.5 space-y-1 text-[13px]">
          {r.cautions.map((c) => (
            <li key={c.name}>
              <b>{c.name}</b> <span className="text-mute">{c.why}</span>
            </li>
          ))}
        </ul>
      )}
      {r.actives.length > 0 && (
        <p className="mt-2 text-[13px]">
          <span className="text-mute">기능 성분 </span>
          {r.actives.map((a) => ACTIVE_LABEL[a]).join(" · ")}
        </p>
      )}
      {r.goods.filter((g) => INGREDIENTS[g.name]?.kind !== "active").length > 0 && (
        <p className="mt-1 text-[13px]">
          <span className="text-mute">보습·진정 </span>
          {r.goods
            .filter((g) => INGREDIENTS[g.name]?.kind !== "active")
            .map((g) => g.name)
            .join(" · ")}
        </p>
      )}
      <button type="button" className="mt-1 min-h-10 text-[13px] font-semibold text-ac" aria-expanded={all} onClick={() => setAll((x) => !x)}>
        {all ? "전성분 접기" : `전성분 ${ingredients.length}개 보기`}
      </button>
      {all && <p className="text-[12px] leading-relaxed text-mute">{ingredients.join(", ")}</p>}
      <p className="mt-1 text-[11px] text-mute">예시 성분 정보예요. 실제 제품은 용기의 전성분을 확인하세요.</p>
    </div>
  );
}
