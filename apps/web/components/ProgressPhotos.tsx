"use client";
import { useMemo, useRef, useState } from "react";
import type { BodyLog } from "@mycodi/engine";
import { useToast } from "@/components/Toast";
import { Card } from "@/components/ui";
import { useBodyPhotos, type BodyPhoto } from "@/lib/data";
import { resizeImage } from "@/lib/image";
import { todayStr, uid } from "@/lib/store";

const short = (d: string) => `${d.slice(2, 4)}.${d.slice(5, 7)}.${d.slice(8)}`;

/** 그 날짜에 가장 가까운(이전) 몸무게 */
function weightNear(log: BodyLog, date: string): number | undefined {
  const keys = Object.keys(log)
    .filter((d) => d <= date && log[d]?.weight !== undefined)
    .sort();
  const k = keys[keys.length - 1];
  return k && Math.abs(Date.parse(date) - Date.parse(k)) <= 7 * 864e5 ? log[k]!.weight : undefined;
}

function Shot({ p, label, weight }: { p?: BodyPhoto; label: string; weight?: number }) {
  return (
    <figure className="min-w-0">
      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-panel">
        {p ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.src} alt={`${label} ${p.date}`} className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full place-items-center text-[13px] text-mute">사진 없음</div>
        )}
        <span className="absolute left-2 top-2 rounded-full bg-black/55 px-2 py-0.5 text-[12px] font-semibold text-white">{label}</span>
      </div>
      {p && (
        <figcaption className="mt-1.5 flex items-baseline justify-between text-[13px] tabular-nums">
          <span>{short(p.date)}</span>
          {weight !== undefined && <span className="text-mute">{weight}kg</span>}
        </figcaption>
      )}
    </figure>
  );
}

/** 변화 사진 — 같은 자세·조명으로 2~4주마다 찍어 두고 처음과 지금을 나란히 본다. */
export function ProgressPhotos({ body }: { body: BodyLog }) {
  const [photos, setPhotos] = useBodyPhotos();
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const sorted = useMemo(() => [...photos].sort((a, b) => a.date.localeCompare(b.date)), [photos]);
  const [pick, setPick] = useState<{ a?: string; b?: string }>({});
  const before = sorted.find((p) => p.id === pick.a) ?? sorted[0];
  const after = sorted.find((p) => p.id === pick.b) ?? (sorted.length > 1 ? sorted[sorted.length - 1] : undefined);
  const days = before && after ? Math.round((Date.parse(after.date) - Date.parse(before.date)) / 864e5) : 0;
  const wa = before ? weightNear(body, before.date) : undefined;
  const wb = after ? weightNear(body, after.date) : undefined;
  const last = sorted[sorted.length - 1];
  const sinceLast = last ? Math.round((Date.parse(todayStr()) - Date.parse(last.date)) / 864e5) : undefined;

  async function add(files: FileList | null) {
    const f = files?.[0];
    if (!f) return;
    try {
      const src = await resizeImage(f, 900, 0.8);
      const p: BodyPhoto = { id: uid(), date: todayStr(), src };
      setPhotos((l) => [...l, p]);
      setPick({});
      toast("사진을 저장했어요", { label: "되돌리기", run: () => setPhotos((l) => l.filter((x) => x.id !== p.id)) });
    } catch {
      toast("사진을 불러오지 못했어요");
    }
  }

  function remove(p: BodyPhoto) {
    setPhotos((l) => l.filter((x) => x.id !== p.id));
    setPick({});
    toast("사진을 지웠어요", { label: "되돌리기", run: () => setPhotos((l) => [...l, p]) });
  }

  function choose(id: string) {
    // 누른 사진을 비교의 한쪽으로: '처음'과 '지금' 중 날짜가 더 가까운 쪽을 바꾼다
    const p = sorted.find((x) => x.id === id)!;
    if (!before || !after) return setPick((s) => ({ ...s, b: id }));
    if (p.id === before.id || p.id === after.id) return;
    const t = Date.parse(p.date);
    const toA = Math.abs(t - Date.parse(before.date)) < Math.abs(t - Date.parse(after.date)) || p.date < before.date;
    setPick(toA && p.date <= after.date ? { a: id, b: after.id } : { a: before.id, b: id });
  }

  return (
    <Card className="lg:col-span-2">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-[17px] font-bold">변화 사진</h2>
          <p className="text-[12px] text-mute">
            {sinceLast === undefined ? "사진은 이 기기에만 저장돼요" : sinceLast >= 14 ? `마지막 사진이 ${sinceLast}일 전이에요. 한 장 남겨 볼까요?` : `마지막 사진 ${sinceLast === 0 ? "오늘" : `${sinceLast}일 전`} · 이 기기에만 저장`}
          </p>
        </div>
        <button onClick={() => input.current?.click()} className="min-h-11 shrink-0 rounded-full bg-ink px-4 text-[14px] font-semibold text-bg">
          사진 추가
        </button>
        <input ref={input} type="file" accept="image/*" capture="user" className="hidden" onChange={(e) => { void add(e.target.files); e.target.value = ""; }} />
      </div>

      {sorted.length === 0 ? (
        <div className="rounded-2xl bg-panel p-4 text-[14px] leading-relaxed">
          <p className="font-semibold">숫자보다 눈으로 보는 게 동기부여가 돼요</p>
          <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-[13px] text-mute">
            <li>아침, 같은 장소·조명에서</li>
            <li>정면·옆모습, 팔은 자연스럽게</li>
            <li>2~4주에 한 번이면 충분해요</li>
          </ul>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <div className="grid grid-cols-2 gap-2.5">
              <Shot p={before} label="처음" weight={wa} />
              <Shot p={after} label="지금" weight={wb} />
            </div>
            {before && after && (
              <p className="mt-2 text-center text-[13px] text-mute tabular-nums">
                {days}일 동안{wa !== undefined && wb !== undefined ? ` · ${wb - wa > 0 ? "+" : ""}${(Math.round((wb - wa) * 10) / 10).toFixed(1)}kg` : ""}
              </p>
            )}
            {sorted.length === 1 && <p className="mt-2 text-center text-[13px] text-mute">한 장 더 찍으면 나란히 비교할 수 있어요.</p>}
          </div>
          <div>
            <p className="mb-1.5 text-[13px] text-mute">모든 사진 · 눌러서 비교할 사진 고르기</p>
            <ul className="grid grid-cols-4 gap-2">
              {[...sorted].reverse().map((p) => {
                const on = p.id === before?.id || p.id === after?.id;
                return (
                  <li key={p.id} className="relative min-w-0">
                    <button onClick={() => choose(p.id)} aria-pressed={on} className={`block w-full overflow-hidden rounded-xl ${on ? "ring-2 ring-ac ring-offset-2 ring-offset-card" : ""}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.src} alt={short(p.date)} className="aspect-[3/4] w-full object-cover" />
                    </button>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-mute tabular-nums">
                      <span>{short(p.date)}</span>
                      <button onClick={() => remove(p)} className="px-1" aria-label={`${p.date} 사진 지우기`}>
                        ✕
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </Card>
  );
}
