"use client";
import { useMemo, useRef, useState } from "react";
import { COLORS, COLOR_KEYS, isColorKey, similarOwned, type Category, type ColorKey, type Formality, type Item, type Warmth } from "@mycodi/engine";
import { ItemThumb } from "@/components/ItemThumb";
import { Button, Field, Seg, inputCls } from "@/components/ui";
import { imagePalette, resizeImage } from "@/lib/image";
import { useCloset } from "@/lib/data";

export const CAT_LABEL: Record<Category, string> = { outer: "아우터", top: "상의", bottom: "하의", shoes: "신발" };

export const SUBS: Record<Category, { v: string; label: string }[]> = {
  outer: [
    { v: "coat", label: "코트" },
    { v: "padding", label: "패딩" },
    { v: "blouson", label: "블루종" },
    { v: "jacket", label: "재킷" },
    { v: "blazer", label: "블레이저" },
    { v: "trench", label: "트렌치" },
    { v: "cardigan", label: "가디건" },
    { v: "fleece", label: "플리스" },
  ],
  top: [
    { v: "tshirt", label: "반팔 티" },
    { v: "longsleeve", label: "긴팔 티" },
    { v: "shirt", label: "셔츠" },
    { v: "knit", label: "니트" },
    { v: "sweatshirt", label: "맨투맨" },
    { v: "hoodie", label: "후드" },
    { v: "polo", label: "폴로" },
  ],
  bottom: [
    { v: "jeans", label: "데님" },
    { v: "slacks", label: "슬랙스" },
    { v: "chino", label: "치노" },
    { v: "shorts", label: "반바지" },
    { v: "jogger", label: "조거" },
    { v: "cargo", label: "카고" },
  ],
  shoes: [
    { v: "sneakers", label: "스니커즈" },
    { v: "derby", label: "더비" },
    { v: "loafers", label: "로퍼" },
    { v: "boots", label: "부츠" },
    { v: "running", label: "러닝화" },
    { v: "sandals", label: "샌들" },
  ],
};

const WARMTH_HINT = ["", "반팔·린넨", "셔츠·청바지", "니트·재킷", "코트·기모", "패딩"];
const FORMAL_HINT = ["", "트레이닝", "캐주얼", "스마트 캐주얼", "비즈니스", "정장"];

export type Draft = Omit<Item, "id" | "wornDates" | "createdAt">;

export function emptyDraft(): Draft {
  return { name: "", category: "top", sub: "tshirt", colors: ["black"], warmth: 2, formality: 2, tags: [] };
}

export function ItemEditor({
  initial,
  aiOn,
  onSave,
  onDelete,
}: {
  initial: Draft;
  aiOn: boolean;
  onSave: (d: Draft) => void;
  onDelete?: () => void;
}) {
  const [d, setD] = useState<Draft>(initial);
  const [tagging, setTagging] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [mockTag, setMockTag] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = (patch: Partial<Draft>) => setD((p) => ({ ...p, ...patch }));
  const [closet] = useCloset();
  const isNew = !onDelete;
  const dupes = useMemo(() => similarOwned({ id: "", category: d.category, sub: d.sub, colors: d.colors }, closet), [d.category, d.sub, d.colors, closet]);

  async function onFile(f: File | undefined) {
    if (!f) return;
    setMsg("");
    let image: string;
    try {
      image = await resizeImage(f);
    } catch {
      setMsg("사진을 읽지 못했습니다.");
      return;
    }
    set({ image });
    if (!aiOn) return;
    setTagging("loading");
    try {
      // 예시 분류(키 없을 때)는 이 주색과 비율로 어림한다
      const shape = await imagePalette(image).catch(() => ({ palette: [], aspect: 1 }));
      const res = await fetch("/api/tag", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ image, hint: d.name || undefined, ...shape }),
      });
      const t = await res.json();
      if (!res.ok) throw new Error(t.error ?? "실패");
      if (!t.isClothing) {
        setTagging("error");
        setMsg("옷이나 신발로 보이지 않습니다. 직접 입력해 주세요.");
        return;
      }
      const cat = t.category as Category;
      setD((p) => ({
        ...p,
        image,
        name: p.name || t.name,
        category: cat,
        sub: SUBS[cat].some((s) => s.v === t.sub) ? t.sub : SUBS[cat][0]!.v,
        colors: (t.colors as string[]).filter(isColorKey).slice(0, 3) as ColorKey[],
        warmth: t.warmth as Warmth,
        formality: t.formality as Formality,
        material: t.material || undefined,
        tags: t.tags,
      }));
      setMockTag(!!t.mock);
      setTagging("done");
    } catch (e) {
      setTagging("error");
      setMsg(e instanceof Error ? e.message : "자동 분류 실패");
    }
  }

  function toggleColor(c: ColorKey) {
    const has = d.colors.includes(c);
    const next = has ? d.colors.filter((x) => x !== c) : [...d.colors, c].slice(-3);
    set({ colors: next.length ? next : [c] });
  }

  function toggleTag(t: string) {
    const tags = d.tags ?? [];
    set({ tags: tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t] });
  }

  const preview: Item = { ...d, id: "preview", wornDates: [], createdAt: "" };

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <button type="button" onClick={() => fileRef.current?.click()} className="relative h-28 w-28 shrink-0" aria-label="사진 선택">
          <ItemThumb item={preview} className="h-28 w-28" />
          <span className="absolute inset-x-1 bottom-1 rounded-lg bg-black/55 py-0.5 text-center text-[11px] text-white">{d.image ? "사진 바꾸기" : "사진 찍기"}</span>
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
        <div className="min-w-0 flex-1 space-y-2">
          <Field label="이름">
            <input className={inputCls} value={d.name} placeholder="예: 싱글 코트" onChange={(e) => set({ name: e.target.value })} />
          </Field>
          <p className="text-[13px] text-mute">
            {tagging === "loading"
              ? "사진을 보고 분류하는 중…"
              : tagging === "done"
                ? mockTag
                  ? "예시 분류예요: 이름과 사진 색으로 어림했어요. 틀린 곳만 고쳐 주세요."
                  : "자동으로 채웠습니다. 틀린 곳만 고쳐 주세요."
                : aiOn
                  ? "사진을 찍으면 종류·색·두께를 자동으로 채웁니다."
                  : "자동 분류는 API 키 설정 후 쓸 수 있습니다."}
          </p>
          {msg && <p className="text-[13px] text-warn">{msg}</p>}
        </div>
      </div>

      <Seg
        value={d.category}
        options={(Object.keys(CAT_LABEL) as Category[]).map((c) => ({ v: c, label: CAT_LABEL[c] }))}
        onChange={(c) => set({ category: c, sub: SUBS[c][0]!.v })}
      />

      <div className="flex flex-wrap gap-1.5">
        {SUBS[d.category].map((s) => (
          <button
            key={s.v}
            type="button"
            onClick={() => set({ sub: s.v })}
            aria-pressed={d.sub === s.v}
            className={`min-h-9 rounded-full px-3 text-sm ${d.sub === s.v ? "bg-ink text-bg" : "bg-panel"}`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div>
        <p className="mb-1.5 text-[13px] text-mute">색 (먼저 고른 색이 주색, 최대 3개)</p>
        <div className="grid grid-cols-8 gap-2">
          {COLOR_KEYS.map((c) => {
            const idx = d.colors.indexOf(c);
            return (
              <button
                key={c}
                type="button"
                onClick={() => toggleColor(c)}
                aria-label={COLORS[c].label}
                aria-pressed={idx >= 0}
                className={`relative aspect-square rounded-full border ${idx >= 0 ? "border-ac ring-2 ring-ac" : "border-line"}`}
                style={{ background: COLORS[c].hex }}
              >
                {idx >= 0 && <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-ac text-[10px] font-bold text-onac">{idx + 1}</span>}
              </button>
            );
          })}
        </div>
        <p className="mt-1 text-[13px]">{d.colors.map((c) => COLORS[c].label).join(" / ")}</p>
      </div>

      <div>
        <p className="mb-1.5 text-[13px] text-mute">두께: {WARMTH_HINT[d.warmth]}</p>
        <Seg value={d.warmth} options={[1, 2, 3, 4, 5].map((v) => ({ v: v as Warmth, label: String(v) }))} onChange={(v) => set({ warmth: v })} />
      </div>
      <div>
        <p className="mb-1.5 text-[13px] text-mute">격식: {FORMAL_HINT[d.formality]}</p>
        <Seg value={d.formality} options={[1, 2, 3, 4, 5].map((v) => ({ v: v as Formality, label: String(v) }))} onChange={(v) => set({ formality: v })} />
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { t: "sport", label: "운동용" },
          { t: "rain-bad", label: "비 오는 날 피하기" },
        ].map(({ t, label }) => (
          <button
            key={t}
            type="button"
            onClick={() => toggleTag(t)}
            aria-pressed={d.tags?.includes(t)}
            className={`min-h-9 rounded-full px-3 text-sm ${d.tags?.includes(t) ? "bg-ac text-onac" : "bg-panel"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Field label="가격 (원, 선택)">
          <input
            className={inputCls}
            inputMode="numeric"
            value={d.source?.price ?? ""}
            onChange={(e) => {
              const n = Number(e.target.value.replace(/\D/g, ""));
              set({ source: { ...d.source, price: n || undefined } });
            }}
          />
        </Field>
        <Field label="무신사 상품 링크 (선택)">
          <input className={inputCls} inputMode="url" value={d.source?.url ?? ""} placeholder="붙여넣기" onChange={(e) => set({ source: { ...d.source, url: e.target.value || undefined, mall: "무신사" } })} />
        </Field>
      </div>

      {isNew && dupes.length > 0 && (
        <p className="rounded-2xl border border-warn/40 bg-warn/5 px-3 py-2 text-[13px]">
          <b>비슷한 옷이 이미 있어요:</b> {dupes.slice(0, 3).map((x) => x.name).join(", ")}
        </p>
      )}

      <div className="flex gap-2 pt-1">
        <Button className="flex-1" disabled={!d.name.trim() || tagging === "loading"} onClick={() => onSave({ ...d, name: d.name.trim() })}>
          저장
        </Button>
        {onDelete && (
          <Button variant="ghost" className="text-warn" onClick={() => (confirmDel ? onDelete() : setConfirmDel(true))}>
            {confirmDel ? "정말 삭제" : "삭제"}
          </Button>
        )}
      </div>
    </div>
  );
}
