"use client";
import { useEffect, useMemo, useState } from "react";
import {
  ACTIVE_LABEL,
  FACE_LABEL,
  HAIR_STYLES,
  SKIN_LABEL,
  STEP_LABEL,
  STEP_ORDER,
  beautyFor,
  beautyToSkinProduct,
  hairProductsFor,
  nextCut,
  productSupply,
  recommendHair,
  skinPlan,
  type Active,
  type FaceShape,
  type HairProfile,
  type RoutineStep,
  type SkinProduct,
  type SkinType,
  type Step,
  type Weather,
  GROWTH_LABEL,
  recommendBeard,
  shaveTips,
  type BeardGrowth,
  SKINCARE_DB,
  analyzeIngredients,
  searchSkincare,
} from "@mycodi/engine";
import { IngredientPanel } from "@/components/IngredientPanel";
import { SalonCard } from "@/components/Salons";
import { BeautyList, MockNote } from "@/components/Beauty";
import { CreamCard } from "@/components/CreamCard";
import { HairArt } from "@/components/HairArt";
import { SkinCondition } from "@/components/SkinCondition";
import { useToast } from "@/components/Toast";
import { Button, Card, Field, Seg, Sheet, inputCls } from "@/components/ui";
import { GlassesCard } from "@/components/GlassesCard";
import { SunCard } from "@/components/SunCard";
import { HairDayCard } from "@/components/HairDayCard";
import { HairlineCard } from "@/components/HairlineCard";
import { useHair, useProfile, useSkinProducts, useSkinType } from "@/lib/data";
import { todayStr, uid } from "@/lib/store";
import { loadForecastOnce } from "@/lib/weather";

function RoutineList({
  title,
  steps,
  onPick,
}: {
  title: string;
  steps: RoutineStep[];
  onPick: (step: Step) => void;
}) {
  return (
    <Card>
      <div className="mb-3 flex items-center gap-2">
        <span
          className={`grid size-8 place-items-center rounded-full text-[15px] ${title === "아침" ? "bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300" : "bg-indigo-100 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300"}`}
          aria-hidden
        >
          {title === "아침" ? "☀" : "☾"}
        </span>
        <h3 className="text-[17px] font-bold">{title}</h3>
        <span className="ml-auto text-[12px] text-mute">
          {steps.length}단계
        </span>
      </div>
      <ol className="relative space-y-3 before:absolute before:bottom-2 before:left-[11px] before:top-2 before:w-px before:bg-line">
        {steps.map((s, i) => (
          <li key={i} className="relative flex items-baseline gap-3 pl-0">
            <span
              className={`relative z-10 grid size-6 shrink-0 place-items-center self-center rounded-full text-[11px] font-bold tabular-nums ${s.product ? "bg-ink text-bg" : "border border-dashed border-ac bg-card text-ac"}`}
            >
              {i + 1}
            </span>
            <span className="w-16 shrink-0 text-[13px] text-mute">
              {STEP_LABEL[s.step]}
            </span>
            {s.product ? (
              <span className="min-w-0">
                {s.product.name}
                {s.product.actives.length > 0 && (
                  <span className="ml-1 text-[12px] text-mute">
                    ({s.product.actives.map((a) => ACTIVE_LABEL[a]).join(", ")})
                  </span>
                )}
              </span>
            ) : (
              <button onClick={() => onPick(s.step)} className="-my-2 min-h-10 min-w-0 text-left text-ac">
                추가 추천: {s.suggestion} <span className="whitespace-nowrap text-[12px] font-semibold underline underline-offset-2">제품 보기</span>
              </button>
            )}
          </li>
        ))}
      </ol>
    </Card>
  );
}

export function Skin() {
  const [skin, setSkin] = useSkinType();
  const [products, setProducts] = useSkinProducts();
  const [weather, setWeather] = useState<Weather | undefined>();
  const [adding, setAdding] = useState(false);
  const [picking, setPicking] = useState<Step | null>(null);
  const [opening, setOpening] = useState<string | null>(null);
  const openingP = products.find((x) => x.id === opening);
  const toast = useToast();
  const [draft, setDraft] = useState<Omit<SkinProduct, "id">>({
    name: "",
    step: "moisturizer",
    actives: [],
    am: true,
    pm: true,
  });

  useEffect(() => {
    loadForecastOnce()
      .then((f) => setWeather(f.today))
      .catch(() => undefined);
  }, []);

  const found = useMemo(() => (adding && draft.name.trim().length >= 2 ? searchSkincare(draft.name, 4) : []), [adding, draft.name]);
  const [inspect, setInspect] = useState<string | null>(null);
  const inspectP = products.find((x) => x.id === inspect);

  const plan = useMemo(
    () => skinPlan(skin, products, weather),
    [skin, products, weather],
  );

  return (
    <div className="space-y-3">
      <Seg
        value={skin}
        options={(Object.keys(SKIN_LABEL) as SkinType[]).map((s) => ({
          v: s,
          label: SKIN_LABEL[s],
        }))}
        onChange={setSkin}
      />

      <Card>
        <h2 className="mb-1 text-[17px] font-bold">오늘 피부 상태</h2>
        <SkinCondition />
      </Card>

      {plan.todayTips.length > 0 && (
        <Card className="bg-acbg">
          <h3 className="mb-1 font-bold">오늘 조정할 것</h3>
          <ul className="space-y-1 text-[14px]">
            {plan.todayTips.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </Card>
      )}

      {plan.conflicts.map((c, i) => (
        <Card key={i} className="border border-warn/40">
          <p className="text-[14px]">
            <b className="text-warn">{c.session} 성분 겹침</b> ·{" "}
            {c.conflict.a === c.conflict.b ? `${ACTIVE_LABEL[c.conflict.a]} 두 번` : `${ACTIVE_LABEL[c.conflict.a]} + ${ACTIVE_LABEL[c.conflict.b]}`}
          </p>
          <p className="mt-0.5 text-[14px] text-mute">
            {c.products[0] === c.products[1]
              ? c.products[0]
              : `${c.products[0]}, ${c.products[1]}`}
            : {c.conflict.reason}. <b className="text-ink">{c.conflict.fix}</b>
          </p>
        </Card>
      ))}

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-5">
        <RoutineList title="아침" steps={plan.am} onPick={setPicking} />
        <RoutineList title="저녁" steps={plan.pm} onPick={setPicking} />
      </div>

      <Card>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-[17px] font-bold">내 제품</h2>
          <button
            className="min-h-11 px-2 text-[14px] font-semibold text-ac"
            onClick={() => setAdding(true)}
          >
            + 추가
          </button>
        </div>
        <ul className="divide-y divide-line">
          {products.map((p) => {
            const sup = productSupply(p, todayStr());
            return (
              <li key={p.id} className="py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0">
                    <span className="block truncate">{p.name}</span>
                    <span className="text-[12px] text-mute">
                      {STEP_LABEL[p.step]} · {[p.am && "아침", p.pm && "저녁"].filter(Boolean).join("/")}
                      {sup && ` · 개봉 ${sup.used}일째`}
                    </span>
                    {p.ingredients && cautionNames(p.ingredients, skin) && (
                      <span className="block text-[12px] text-warn">살펴볼 성분: {cautionNames(p.ingredients, skin)}</span>
                    )}
                  </span>
                  <span className="flex shrink-0 items-center">
                    {sup && sup.state !== "ok" && (
                      <button className="min-h-11 rounded-xl px-2 text-[13px] font-semibold text-ac" onClick={() => setPicking(p.step)}>
                        다시 사기
                      </button>
                    )}
                    {p.ingredients && (
                      <button className="min-h-11 px-2 text-[13px] text-mute" onClick={() => setInspect(p.id)}>
                        성분
                      </button>
                    )}
                    <button className="min-h-11 px-2 text-[13px] text-mute" onClick={() => setOpening(p.id)}>
                      {sup ? "개봉일" : "개봉일 넣기"}
                    </button>
                    <button className="min-h-11 px-2 text-[13px] text-mute" onClick={() => setProducts((ps) => ps.filter((x) => x.id !== p.id))}>
                      빼기
                    </button>
                  </span>
                </div>
                {sup && (
                  <div className="mt-1 flex items-center gap-2">
                    <div className="h-1.5 flex-1 rounded-full bg-panel" aria-hidden>
                      <div
                        className={`h-1.5 rounded-full ${sup.state === "ok" ? "bg-ink/30" : sup.state === "low" ? "bg-ac" : "bg-warn"}`}
                        style={{ width: `${Math.max(4, Math.min(100, (Math.max(0, sup.left) / sup.life) * 100))}%` }}
                      />
                    </div>
                    <span className={`shrink-0 text-[12px] tabular-nums ${sup.state === "out" ? "font-semibold text-warn" : sup.state === "low" ? "font-semibold text-ac" : "text-mute"}`}>
                      {sup.state === "out" ? "다 썼을 때예요" : `약 ${sup.left}일 남음`}
                    </span>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </Card>
      <SunCard weather={weather} />
      <CreamCard skin={skin} weather={weather} />
      <p className="text-[12px] text-mute">
        피부 질환이 의심되는 증상(심한 염증, 오래가는 발진)은 피부과 진료를
        받으세요. 이 탭은 루틴 정리용입니다.
      </p>

      <Sheet open={picking !== null} onClose={() => setPicking(null)} title={picking ? `${STEP_LABEL[picking]} 고르기` : ""}>
        {picking && (
          <>
            <MockNote />
            <p className="mb-3 text-[14px]">
              <b>{SKIN_LABEL[skin]}</b> 피부에 맞는 것부터 보여 드려요.
            </p>
            <BeautyList
              products={beautyFor(picking, skin)}
              owned={products.map((p) => p.name)}
              onAdd={(bp) => {
                const sp = { ...beautyToSkinProduct(bp, uid()), ingredients: SKINCARE_DB.find((r) => r.id === bp.id)?.ingredients };
                setProducts((ps) => [...ps, sp]);
                setPicking(null);
                toast(`루틴에 넣었어요: ${bp.name}`, { label: "되돌리기", run: () => setProducts((ps) => ps.filter((x) => x.id !== sp.id)) });
              }}
            />
          </>
        )}
      </Sheet>

      <Sheet open={!!openingP} onClose={() => setOpening(null)} title={openingP ? `${openingP.name} 개봉일` : ""}>
        {openingP && (
          <div className="space-y-3">
            <p className="text-[14px] text-mute">뜯은 날을 알려 주면 보통 쓰는 양으로 언제쯤 다 쓸지 어림해요. 다 써 갈 때 관리 화면에서 알려 드려요.</p>
            <Button
              className="w-full"
              onClick={() => {
                setProducts((ps) => ps.map((x) => (x.id === openingP.id ? { ...x, openedOn: todayStr() } : x)));
                setOpening(null);
              }}
            >
              오늘 새로 뜯었어요
            </Button>
            <Field label="다른 날">
              <input
                type="date"
                max={todayStr()}
                className={inputCls}
                value={openingP.openedOn ?? ""}
                onChange={(e) => setProducts((ps) => ps.map((x) => (x.id === openingP.id ? { ...x, openedOn: e.target.value || undefined } : x)))}
              />
            </Field>
          </div>
        )}
      </Sheet>

      <Sheet open={inspectP !== undefined} onClose={() => setInspect(null)} title={inspectP ? inspectP.name : ""}>
        {inspectP?.ingredients && <IngredientPanel ingredients={inspectP.ingredients} skin={skin} />}
      </Sheet>

      <Sheet open={adding} onClose={() => setAdding(false)} title="제품 추가">
        <div className="space-y-3">
          <Field label="제품 이름">
            <input
              className={inputCls}
              value={draft.name}
              placeholder="예: 시카 토너, 수더랩"
              onChange={(e) => setDraft({ ...draft, name: e.target.value, ingredients: undefined })}
            />
          </Field>
          {!draft.ingredients && found.length > 0 && (
            <ul className="-mt-1 overflow-hidden rounded-2xl border border-line" aria-label="찾은 제품">
              {found.map((r) => (
                <li key={r.id} className="border-b border-line last:border-0">
                  <button
                    type="button"
                    className="flex min-h-12 w-full items-center justify-between gap-2 px-3 text-left text-[14px] hover:bg-panel"
                    onClick={() =>
                      setDraft({
                        name: `${r.brand} ${r.name}`,
                        step: r.step,
                        actives: analyzeIngredients(r.ingredients, skin, "").actives,
                        am: r.am,
                        pm: r.pm,
                        ingredients: r.ingredients,
                      })
                    }
                  >
                    <span className="min-w-0 truncate">
                      <span className="text-mute">{r.brand}</span> {r.name}
                    </span>
                    <span className="shrink-0 text-[12px] text-mute">{STEP_LABEL[r.step]} · 성분 채우기</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {draft.ingredients && <IngredientPanel ingredients={draft.ingredients} skin={skin} />}
          <div className="flex flex-wrap gap-1.5">
            {STEP_ORDER.map((s: Step) => (
              <button
                key={s}
                onClick={() => setDraft({ ...draft, step: s })}
                aria-pressed={draft.step === s}
                className={`min-h-9 rounded-full px-3 text-sm ${draft.step === s ? "bg-ink text-bg" : "bg-panel"}`}
              >
                {STEP_LABEL[s]}
              </button>
            ))}
          </div>
          <div>
            <p className="mb-1.5 text-[13px] text-mute">들어 있는 주요 성분</p>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(ACTIVE_LABEL) as Active[]).map((a) => {
                const on = draft.actives.includes(a);
                return (
                  <button
                    key={a}
                    onClick={() =>
                      setDraft({
                        ...draft,
                        actives: on
                          ? draft.actives.filter((x) => x !== a)
                          : [...draft.actives, a],
                      })
                    }
                    aria-pressed={on}
                    className={`min-h-9 rounded-full px-3 text-sm ${on ? "bg-ac text-onac" : "bg-panel"}`}
                  >
                    {ACTIVE_LABEL[a]}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex gap-2">
            {(["am", "pm"] as const).map((k) => (
              <button
                key={k}
                onClick={() => setDraft({ ...draft, [k]: !draft[k] })}
                aria-pressed={draft[k]}
                className={`min-h-11 flex-1 rounded-xl ${draft[k] ? "bg-ink text-bg" : "bg-panel"}`}
              >
                {k === "am" ? "아침에 씀" : "저녁에 씀"}
              </button>
            ))}
          </div>
          <Button
            className="w-full"
            disabled={!draft.name.trim() || (!draft.am && !draft.pm)}
            onClick={() => {
              setProducts((ps) => [
                ...ps,
                { ...draft, name: draft.name.trim(), id: uid() },
              ]);
              setDraft({
                name: "",
                step: "moisturizer",
                actives: [],
                am: true,
                pm: true,
              });
              setAdding(false);
            }}
          >
            추가
          </Button>
        </div>
      </Sheet>
    </div>
  );
}

/** 내 피부에 살펴볼 성분 이름들 (없으면 빈 문자열) */
function cautionNames(ingredients: string[], skin: SkinType): string {
  return analyzeIngredients(ingredients, skin, "")
    .cautions.map((c) => c.name)
    .join(", ");
}

function BeardCard() {
  const [hair, setHair] = useHair();
  const [skin] = useSkinType();
  const [me] = useProfile();
  const growth: BeardGrowth = hair.beard ?? "normal";
  const recs = recommendBeard(hair.face, growth, me.dressCode === "suit").slice(0, 3);
  const tips = shaveTips(skin);
  return (
    <Card className="lg:max-w-3xl">
      <h2 className="text-[17px] font-bold">수염</h2>
      <p className="mb-3 text-[13px] text-mute">
        {FACE_LABEL[hair.face]} 얼굴{me.dressCode === "suit" ? " · 정장 회사" : ""} 기준이에요
      </p>
      <p className="mb-1.5 text-[13px] text-mute">수염이 나는 정도</p>
      <Seg value={growth} options={(Object.keys(GROWTH_LABEL) as BeardGrowth[]).map((g) => ({ v: g, label: GROWTH_LABEL[g] }))} onChange={(beard) => setHair({ ...hair, beard })} />
      <ul className="mt-3 space-y-2">
        {recs.map((r, i) => {
          const on = hair.beardKey === r.style.key;
          return (
            <li key={r.style.key}>
              <button
                onClick={() => setHair({ ...hair, beardKey: on ? undefined : r.style.key })}
                aria-pressed={on}
                className={`w-full rounded-2xl p-3.5 text-left transition ${on ? "bg-acbg ring-2 ring-ac" : "bg-panel hover:bg-line/50"}`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[15px] font-semibold">
                    {i === 0 && <span className="mr-1.5 text-[12px] font-bold text-ac">추천</span>}
                    {r.style.name}
                  </p>
                  {on && <span className="shrink-0 text-[12px] font-semibold text-ac">내 스타일</span>}
                </div>
                <p className="mt-0.5 text-[12px] text-mute">{r.why.join(" · ")}</p>
                <p className="mt-1.5 text-[13px] leading-snug">{r.style.how}</p>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-4 border-t border-line pt-3">
        <p className="mb-1.5 text-[13px] font-semibold">면도 요령 · {SKIN_LABEL[skin]} 피부</p>
        <ul className="list-disc space-y-1 pl-5 text-[13px] text-mute">
          {tips.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

export function Hair() {
  const [hair, setHair] = useHair();
  const recs = useMemo(() => recommendHair(hair), [hair]);
  const set = (p: Partial<HairProfile & { styleKey?: string }>) =>
    setHair({ ...hair, ...p });
  const chosen = HAIR_STYLES.find((s) => s.key === hair.styleKey);
  const cut = chosen
    ? nextCut(hair.lastCutOn, chosen.cycleWeeks, todayStr())
    : undefined;

  return (
    <div className="space-y-3">
      <HairDayCard className="lg:max-w-3xl" />
      {chosen && (
        <Card className="bg-acbg lg:max-w-3xl">
          <div className="flex items-center gap-3">
            <HairArt style={chosen.key} className="size-14 shrink-0 rounded-2xl bg-card" />
            <div>
              <p className="text-[13px] text-mute">지금 스타일</p>
              <p className="text-[17px] font-bold">{chosen.name}</p>
            </div>
          </div>
          {cut ? (
            <p className="mt-1 text-[15px]">
              {cut.daysLeft > 0 ? (
                <>
                  다음 커트까지 <b className="tabular-nums">{cut.daysLeft}일</b>{" "}
                  ({cut.due})
                </>
              ) : (
                <b className="text-warn">
                  커트할 때가 지났습니다 ({-cut.daysLeft}일)
                </b>
              )}
            </p>
          ) : (
            <p className="mt-1 text-[14px] text-mute">
              마지막 커트 날짜를 넣으면 다음 커트 시점을 알려 줍니다.
            </p>
          )}
          <div className="mt-2 flex items-end gap-2">
            <Field label="마지막 커트">
              <input
                type="date"
                className={inputCls}
                value={hair.lastCutOn ?? ""}
                onChange={(e) =>
                  set({ lastCutOn: e.target.value || undefined })
                }
              />
            </Field>
            <Button
              variant="ghost"
              onClick={() => set({ lastCutOn: todayStr() })}
            >
              오늘 잘랐음
            </Button>
          </div>
        </Card>
      )}

      {chosen && (
        <Card className="lg:max-w-3xl">
          <h2 className="text-[17px] font-bold">{chosen.name} 손질 제품</h2>
          <p className="mb-3 text-[13px] text-mute">
            {hair.thickness === "thin" || hair.density === "low" ? "숱이 적은 편이라 볼륨 제품을 함께 넣었어요. " : ""}예시 상품이에요. 무신사 뷰티 연결 전까지 보여 주는 가상 데이터입니다.
          </p>
          <BeautyList products={hairProductsFor(chosen.key, hair.thickness === "thin" || hair.density === "low")} />
        </Card>
      )}

      {chosen && <SalonCard style={chosen} />}

      <Card className="lg:max-w-3xl">
        <h2 className="mb-2 text-[17px] font-bold">내 얼굴과 모발</h2>
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(FACE_LABEL) as FaceShape[]).map((f) => (
              <button
                key={f}
                onClick={() => set({ face: f })}
                aria-pressed={hair.face === f}
                className={`min-h-9 rounded-full px-3 text-sm ${hair.face === f ? "bg-ink text-bg" : "bg-panel"}`}
              >
                {FACE_LABEL[f]}
              </button>
            ))}
          </div>
          <Seg
            value={hair.thickness}
            options={[
              { v: "thin", label: "모발 얇음" },
              { v: "normal", label: "보통" },
              { v: "thick", label: "굵음" },
            ]}
            onChange={(v) => set({ thickness: v })}
          />
          <Seg
            value={hair.density}
            options={[
              { v: "low", label: "숱 적음" },
              { v: "normal", label: "보통" },
              { v: "high", label: "많음" },
            ]}
            onChange={(v) => set({ density: v })}
          />
          <Seg
            value={hair.curl}
            options={[
              { v: "straight", label: "직모" },
              { v: "wavy", label: "반곱슬" },
              { v: "curly", label: "곱슬" },
            ]}
            onChange={(v) => set({ curl: v })}
          />
          <Seg
            value={hair.forehead}
            options={[
              { v: "show", label: "이마 드러내기" },
              { v: "any", label: "상관없음" },
              { v: "hide", label: "이마 덮기" },
            ]}
            onChange={(v) => set({ forehead: v })}
          />
        </div>
      </Card>

      <h2 className="pt-3 text-[19px] font-bold">어울리는 스타일</h2>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-5 xl:grid-cols-3">
        {recs.map((r, i) => (
          <Card key={r.style.key} className="flex flex-col">
            <div className="mb-2 flex items-center gap-3">
              <HairArt style={r.style.key} className="size-20 shrink-0 rounded-2xl bg-panel" />
              <div className="min-w-0">
                <p className="text-[12px] font-semibold text-ac">추천 {i + 1}</p>
                <h3 className="text-[18px] font-bold leading-tight">{r.style.name}</h3>
                <p className="text-[12px] text-mute">{r.style.cycleWeeks}주마다 커트</p>
              </div>
            </div>
            <ul className="mt-1 space-y-0.5 text-[14px] text-mute">
              {r.why.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
            <div className="my-3 rounded-2xl bg-panel p-3">
              <p className="text-[12px] text-mute">미용실에 보여줄 요청</p>
              <p className="text-[15px]">{r.style.request}</p>
            </div>
            <Button
              variant={hair.styleKey === r.style.key ? "accent" : "ghost"}
              className="mt-auto w-full"
              onClick={() => set({ styleKey: r.style.key })}
            >
              {hair.styleKey === r.style.key
                ? "지금 이 스타일"
                : "이 스타일로 관리하기"}
            </Button>
          </Card>
        ))}
      </div>

      <div className="pt-3">
        <BeardCard />
      </div>
      <GlassesCard className="lg:max-w-3xl" />
      <HairlineCard className="lg:max-w-3xl" />
    </div>
  );
}
