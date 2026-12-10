"use client";
import { useState } from "react";
import { FABRICS, FABRIC_LABEL, STAINS, STAIN_KINDS, stainGuide, type Fabric, type StainKind } from "@mycodi/engine";
import { Chip } from "@/components/ui";

/** 얼룩 응급처치: 얼룩 종류와 소재를 고르면 지금·집에서 할 일 */
export function StainGuide({ fabric: initFabric = "cotton", itemName, onBack }: { fabric?: Fabric; itemName?: string; onBack?: () => void }) {
  const [stain, setStain] = useState<StainKind>("coffee");
  const [fabric, setFabric] = useState<Fabric>(initFabric);
  const g = stainGuide(stain, fabric);

  return (
    <div className="space-y-4">
      {onBack && (
        <button onClick={onBack} className="min-h-9 text-[14px] font-semibold text-ac">
          ‹ {itemName ?? "돌아가기"}
        </button>
      )}
      <section>
        <h3 className="mb-2 text-[14px] font-semibold">무엇이 묻었나요</h3>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="얼룩 종류">
          {STAIN_KINDS.map((k) => (
            <Chip key={k} on={k === stain} onClick={() => setStain(k)}>
              {STAINS[k].label}
            </Chip>
          ))}
        </div>
      </section>
      <section>
        <h3 className="mb-2 text-[14px] font-semibold">옷 소재</h3>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="소재">
          {FABRICS.map((f) => (
            <Chip key={f} on={f === fabric} onClick={() => setFabric(f)}>
              {FABRIC_LABEL[f]}
            </Chip>
          ))}
        </div>
      </section>

      <div className="rounded-2xl bg-acbg p-4" aria-live="polite">
        <p className="text-[13px] font-semibold text-ac">지금 바로 · {g.water}</p>
        <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-[14px]">
          {g.now.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </div>
      <div className="rounded-2xl bg-panel p-4">
        <p className="text-[13px] font-semibold">{g.pro ? "세탁소로" : "집에 와서"}</p>
        <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-[14px]">
          {g.home.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </div>
      <div className="rounded-2xl border border-line p-4">
        <p className="text-[13px] font-semibold text-warn">하지 마세요</p>
        <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[14px]">
          {g.avoid.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        {g.note && <p className="mt-2 text-[13px] text-mute">{g.note}</p>}
      </div>
      <p className="text-[12px] text-mute">빨기 전에 옷 안쪽 안 보이는 곳에 먼저 시험해 보세요. 세탁 라벨이 우선이에요.</p>
    </div>
  );
}
