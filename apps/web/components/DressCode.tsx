"use client";
import { useEffect, useMemo, useState } from "react";
import { DRESS_CODES, DRESS_CODE_KEYS, dressCodeLooks, guessDressCode, outfitItems, type DressCodeKey, type Weather } from "@mycodi/engine";
import { OutfitBoard, itemToPiece } from "@/components/OutfitBoard";
import { useToast } from "@/components/Toast";
import { Button, Card, Chip, inputCls } from "@/components/ui";
import { useCloset, useOutfits, useProfile } from "@/lib/data";
import { todayStr, uid } from "@/lib/store";
import { loadForecastOnce } from "@/lib/weather";

/** 드레스코드 해석기: 문구를 고르거나 붙여 넣으면 뜻과 내 옷장 조합 */
export function DressCodePanel() {
  const [closet] = useCloset();
  const [profile] = useProfile();
  const [, setOutfits] = useOutfits();
  const toast = useToast();
  const today = todayStr();
  const [code, setCode] = useState<DressCodeKey>("smart");
  const [text, setText] = useState("");
  const [wx, setWx] = useState<Weather>({ tMin: 10, tMax: 18, rainProb: 0 });
  useEffect(() => {
    loadForecastOnce()
      .then((f) => setWx(f.today))
      .catch(() => undefined);
  }, []);
  const d = DRESS_CODES[code];
  const res = useMemo(() => dressCodeLooks(code, closet, profile, wx, today), [code, closet, profile, wx, today]);

  function onText(v: string) {
    setText(v);
    const g = guessDressCode(v);
    if (g) setCode(g);
  }
  function save(ids: string[]) {
    setOutfits((os) => [{ id: uid(), title: `${d.label} 코디`, itemIds: ids, createdAt: new Date().toISOString() }, ...os]);
    toast("내 코디에 저장했어요");
  }

  return (
    <div className="space-y-4 lg:max-w-4xl">
      <Card>
        <label htmlFor="dc-text" className="text-[14px] font-semibold">
          초대장·공지에 적힌 드레스코드
        </label>
        <input id="dc-text" className={`${inputCls} mt-2`} placeholder="예: 스마트 캐주얼, 세미 포멀, 결혼식 하객" value={text} onChange={(e) => onText(e.target.value)} />
        {text && !guessDressCode(text) && <p className="mt-1.5 text-[12px] text-mute">못 알아들었어요. 아래에서 골라 주세요.</p>}
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="드레스코드">
          {DRESS_CODE_KEYS.map((k) => (
            <Chip key={k} on={k === code} onClick={() => setCode(k)}>
              {DRESS_CODES[k].label}
            </Chip>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="text-[17px] font-bold">{d.label}</h2>
        <p className="mt-1 text-[14px]">{d.what}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <div className="rounded-2xl bg-acbg p-3">
            <p className="text-[13px] font-semibold text-ac">이렇게</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[13px]">
              {d.must.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-panel p-3">
            <p className="text-[13px] font-semibold text-warn">피하기</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[13px]">
              {d.avoid.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-2 text-[12px] text-mute">이런 말로도 써요: {d.aka.join(", ")}</p>
      </Card>

      <section>
        <h2 className="mb-2 text-[17px] font-bold">내 옷장에서 맞춰 보면</h2>
        {res.picks.length ? (
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {res.picks.map((p) => {
              const items = outfitItems(p);
              return (
                <li key={items.map((i) => i.id).join()} className="flex flex-col rounded-[24px] border border-line/70 bg-card p-3">
                  <OutfitBoard pieces={items.map(itemToPiece)} />
                  <p className="mt-2 line-clamp-2 text-[12px] text-mute">{items.map((i) => i.name).join(" · ")}</p>
                  <Button variant="ghost" className="mt-auto w-full" onClick={() => save(items.map((i) => i.id))}>
                    저장
                  </Button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="rounded-2xl bg-panel p-4 text-[14px]">
            지금 옷장으로는 맞추기 어려워요. 모자란 것: <b className="font-semibold">{res.missing.join(", ")}</b>
          </p>
        )}
        <p className="mt-2 text-[12px] text-mute">오늘 날씨 기준으로 골랐어요. 빨래 바구니·보관 중인 옷은 빼고 봐요.</p>
      </section>
    </div>
  );
}
