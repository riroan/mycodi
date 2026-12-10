"use client";
import { useState } from "react";
import { CREAM_INFO, CREAM_KINDS, SKINCARE_DB, SKIN_LABEL, beautyToSkinProduct, creamPicks, creamProducts, type BeautyProduct, type CreamKind, type SkinType, type Weather } from "@mycodi/engine";
import { BeautyList, MockNote } from "@/components/Beauty";
import { Card, Chip } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { useSkinProducts } from "@/lib/data";
import { uid } from "@/lib/store";

/** 크림 종류 안내와 내 피부·오늘 날씨에 맞는 크림 */
export function CreamCard({ skin, weather, className = "" }: { skin: SkinType; weather?: Weather; className?: string }) {
  // 남성 기본: 면도는 한다고 본다
  const picks = creamPicks(skin, weather, { shaves: true });
  // 직접 고르기 전엔 날씨가 늦게 와도 메인 추천을 따라간다
  const [chosen, setSel] = useState<CreamKind | null>(null);
  const sel = chosen ?? picks[0]!.kind;
  const [products, setProducts] = useSkinProducts();
  const toast = useToast();
  const info = CREAM_INFO[sel];
  const owned = products.map((p) => p.name);

  function add(bp: BeautyProduct) {
    const sp = { ...beautyToSkinProduct(bp, uid()), ingredients: SKINCARE_DB.find((r) => r.id === bp.id)?.ingredients };
    setProducts((ps) => [...ps, sp]);
    toast(`루틴에 넣었어요: ${bp.name}`, { label: "되돌리기", run: () => setProducts((ps) => ps.filter((x) => x.id !== sp.id)) });
  }

  return (
    <Card className={className}>
      <h2 className="text-[17px] font-bold">크림 고르기</h2>
      <p className="mb-3 mt-0.5 text-[13px] text-mute">{SKIN_LABEL[skin]} 피부{weather ? "와 오늘 날씨" : ""} 기준 추천이에요</p>
      <ul className="space-y-1.5">
        {picks.map((p, i) => (
          <li key={p.kind}>
            <button
              onClick={() => setSel(p.kind)}
              aria-pressed={sel === p.kind}
              className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left ${sel === p.kind ? "bg-acbg ring-2 ring-ac" : "bg-panel hover:bg-line/50"}`}
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold">
                  {i === 0 && <span className="mr-1.5 text-[12px] font-bold text-ac">메인</span>}
                  {CREAM_INFO[p.kind].label}
                </span>
                <span className="block text-[12px] text-mute">{p.why}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <p className="mb-1.5 mt-4 text-[13px] text-mute">모든 크림 종류</p>
      <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 lg:flex-wrap">
        {CREAM_KINDS.map((k) => (
          <Chip key={k} on={sel === k} onClick={() => setSel(k)}>
            {CREAM_INFO[k].label}
          </Chip>
        ))}
      </div>

      <div className="mt-3 rounded-2xl border border-line p-3.5">
        <p className="text-[16px] font-bold">{info.label}</p>
        <p className="mt-0.5 text-[14px]">{info.what}</p>
        <dl className="mt-2.5 grid grid-cols-[4.5rem_1fr] gap-x-2 gap-y-1 text-[13px]">
          <dt className="text-mute">제형</dt>
          <dd>{info.texture}</dd>
          <dt className="text-mute">언제</dt>
          <dd>{info.when}</dd>
          <dt className="text-mute">맞는 피부</dt>
          <dd>{info.skins.length >= 5 ? "모든 피부" : info.skins.map((s) => SKIN_LABEL[s]).join(" · ")}</dd>
          <dt className="text-mute">볼 성분</dt>
          <dd>{info.keys.join(" · ")}</dd>
        </dl>
        <p className="mt-2.5 rounded-xl bg-panel p-2.5 text-[13px]">{info.how}</p>
        {!info.face && <p className="mt-2 text-[12px] text-mute">얼굴 루틴 단계가 아니라 내 제품엔 넣지 않아요.</p>}
      </div>

      <div className="mt-3">
        <MockNote />
        <BeautyList products={creamProducts(sel)} owned={owned} onAdd={info.face ? add : undefined} />
      </div>
    </Card>
  );
}
