"use client";
import { useMemo, useState } from "react";
import { COLORS, TONE_INFO, TONE_QUIZ, closetTone, toneFrom, type ColorKey, type Tone } from "@mycodi/engine";
import { ItemThumb } from "@/components/ItemThumb";
import { Button, Card, Sheet } from "@/components/ui";
import { useCloset, useProfile } from "@/lib/data";
import { centerColor, resizeImage } from "@/lib/image";

function Swatches({ colors, label }: { colors: ColorKey[]; label: string }) {
  return (
    <div>
      <p className="mb-1.5 text-[12px] text-mute">{label}</p>
      <ul className="flex flex-wrap gap-1.5">
        {colors.map((c) => (
          <li key={c} className="flex items-center gap-1.5 rounded-full border border-line py-1 pl-1 pr-2.5 text-[12px]">
            <span className="size-4 rounded-full ring-1 ring-black/10" style={{ background: COLORS[c].hex }} aria-hidden />
            {COLORS[c].label}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Quiz({ onDone }: { onDone: (t: Tone) => void }) {
  const [ans, setAns] = useState<number[]>([]);
  const i = ans.length;
  const q = TONE_QUIZ[i];
  if (!q) return null;
  return (
    <div>
      <div className="mb-3 flex gap-1" aria-hidden>
        {TONE_QUIZ.map((_, k) => (
          <span key={k} className={`h-1 flex-1 rounded-full ${k <= i ? "bg-ink" : "bg-line"}`} />
        ))}
      </div>
      <p className="text-[12px] text-mute tabular-nums">
        {i + 1} / {TONE_QUIZ.length}
      </p>
      <p className="mb-3 mt-0.5 text-[17px] font-semibold">{q.q}</p>
      <div className="space-y-2">
        {q.options.map((o, k) => (
          <button
            key={o.label}
            onClick={() => {
              const next = [...ans, k];
              if (next.length === TONE_QUIZ.length) onDone(toneFrom(next).tone);
              else setAns(next);
            }}
            className="flex min-h-12 w-full items-center rounded-2xl border border-line px-4 text-left text-[15px] hover:bg-panel"
          >
            {o.label}
          </button>
        ))}
      </div>
      {i > 0 && (
        <button onClick={() => setAns(ans.slice(0, -1))} className="mt-3 min-h-9 text-[13px] text-mute">
          ← 이전 문항
        </button>
      )}
      <p className="mt-4 text-[12px] text-mute">자연광 아래에서 보면 더 정확해요. 전문 진단이 아니라 옷 고를 때 참고할 정도예요.</p>
    </div>
  );
}

/** 셀카 한 장으로 톤 어림. 키가 없으면 얼굴 가운데 평균색으로 만든 예시 분석 */
function PhotoTone({ onDone }: { onDone: (t: Tone) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [res, setRes] = useState<{ tone: Tone; why: string; mock?: boolean; skin?: [number, number, number] } | null>(null);
  async function pick(f: File | undefined) {
    if (!f) return;
    setBusy(true);
    setErr("");
    setRes(null);
    try {
      const image = await resizeImage(f, 640, 0.8);
      const skin = await centerColor(image);
      const r = await fetch("/api/tone", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ image, skin }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "분석하지 못했어요");
      setRes({ ...j, skin });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "분석하지 못했어요");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mb-5 rounded-2xl border border-line p-3.5">
      {!res ? (
        <>
          <p className="text-[14px] font-semibold">셀카로 보기</p>
          <p className="mt-0.5 text-[12px] text-mute">자연광에서 화장·필터 없이 정면으로. 사진은 분석에만 쓰고 저장하지 않아요.</p>
          <label className={`mt-2.5 flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-panel text-[14px] font-semibold focus-within:ring-2 focus-within:ring-ac ${busy ? "opacity-60" : ""}`}>
            {busy ? "보는 중…" : "사진 고르기"}
            <input type="file" accept="image/*" capture="user" className="sr-only" disabled={busy} onChange={(e) => pick(e.target.files?.[0])} />
          </label>
          {err && <p className="mt-2 text-[13px] text-warn">{err}</p>}
        </>
      ) : (
        <>
          <p className="text-[12px] text-mute">{res.mock ? "예시 분석 (얼굴 가운데 평균색으로 어림)" : "사진 분석 결과"}</p>
          <p className="mt-0.5 flex items-center gap-2">
            {res.skin && <span className="size-5 shrink-0 rounded-full ring-1 ring-black/10" style={{ background: `rgb(${res.skin.join(",")})` }} aria-hidden />}
            <span className="text-[20px] font-bold">{TONE_INFO[res.tone].label}</span>
          </p>
          <p className="mt-1 text-[13px]">{res.why}</p>
          <div className="mt-3 flex gap-2">
            <Button className="flex-1" onClick={() => onDone(res.tone)}>
              이 톤으로 저장
            </Button>
            <Button variant="ghost" onClick={() => setRes(null)}>
              다시
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

/** 퍼스널 컬러 자가 체크와 결과 */
export function ToneCard({ className = "" }: { className?: string }) {
  const [p, setP] = useProfile();
  const [closet] = useCloset();
  const [quiz, setQuiz] = useState(false);
  const info = p.tone ? TONE_INFO[p.tone] : undefined;
  const ct = useMemo(() => (p.tone ? closetTone(closet, p.tone) : undefined), [closet, p.tone]);
  return (
    <Card className={className}>
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <h2 className="font-bold">퍼스널 컬러</h2>
        {info && (
          <button onClick={() => setQuiz(true)} className="min-h-9 text-[13px] font-semibold text-ac">
            다시 하기
          </button>
        )}
      </div>
      {!info ? (
        <>
          <p className="mb-3 text-[14px] text-mute">셀카 한 장이나 질문 6개로 웜·쿨과 선명·부드러움을 어림해요. 결과는 상의·아우터 색 추천에 반영돼요.</p>
          <Button className="w-full" onClick={() => setQuiz(true)}>
            1분 체크하기
          </Button>
        </>
      ) : (
        <div className="space-y-3">
          <p>
            <span className="text-[22px] font-bold">{info.label}</span>
            <span className="ml-2 text-[14px] text-mute">{info.desc}</span>
          </p>
          <Swatches colors={info.best} label="얼굴 가까이 두면 좋은 색" />
          <Swatches colors={info.avoid} label="상의로는 피하고 하의·신발로" />
          <p className="rounded-2xl bg-panel p-3 text-[13px]">{info.tip}</p>
          {ct && ct.avoid.length > 0 && (
            <div>
              <p className="mb-1.5 text-[12px] text-mute">내 옷장에서 얼굴 가까이엔 아쉬운 옷 {ct.avoid.length}벌 · 안에 잘 맞는 색 이너를 받쳐 입으면 괜찮아요</p>
              <ul className="flex gap-1.5 overflow-x-auto no-scrollbar">
                {ct.avoid.slice(0, 6).map((i) => (
                  <li key={i.id} className="w-14 shrink-0">
                    <ItemThumb item={i} className="aspect-square" />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
      <Sheet open={quiz} onClose={() => setQuiz(false)} title="퍼스널 컬러 체크">
        {quiz && (
          <PhotoTone
            onDone={(tone) => {
              setP((x) => ({ ...x, tone }));
              setQuiz(false);
            }}
          />
        )}
        {quiz && <p className="mb-3 text-[13px] font-semibold text-mute">또는 질문으로 체크</p>}
        {quiz && (
          <Quiz
            onDone={(tone) => {
              setP((x) => ({ ...x, tone }));
              setQuiz(false);
            }}
          />
        )}
      </Sheet>
    </Card>
  );
}
