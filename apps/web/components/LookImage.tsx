"use client";
import { useEffect, useState, useSyncExternalStore } from "react";

/*
 * AI 착장 이미지: 코디의 옷 사진들로 만든 전신 사진. 서버(/api/lookimage)에 사진 조합별로 저장돼 있다.
 * 키는 서버와 같게 sha256(사진 주소들 + 입는 법) 앞 32자.
 */
// 키 → 파일 시각 (다시 만들면 바뀐다)
let known = new Map<string, number>();
let loadedAt = 0;
// 만드는 중인 키. 모듈에 두어 다른 화면에 갔다 와도 "만드는 중"이 이어진다 (서버는 화면을 떠나도 끝까지 만든다)
const pending = new Set<string>();
let ver = 0;
const subs = new Set<() => void>();
const notify = () => (ver++, subs.forEach((f) => f()));

/** 다른 기기나 떠나 있던 사이에 생긴 이미지도 보이게, 화면에 올 때마다 (15초에 한 번까지) 목록을 다시 받는다 */
function loadKnown() {
  if (Date.now() - loadedAt < 15_000) return;
  loadedAt = Date.now();
  void fetch("/api/lookimage")
    .then((r) => r.json())
    .then((j: { keys?: string[]; v?: Record<string, number> }) => void (known = new Map((j.keys ?? []).map((k) => [k, j.v?.[k] ?? 0]))))
    .catch(() => void (loadedAt = 0))
    .finally(notify);
}

async function keyOf(images: string[], styling?: string): Promise<string> {
  const text = images.join("\n") + (styling ? `\n#${styling}` : "");
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

export type LookImageState = ReturnType<typeof useLookImage>;

/** AI에게 사진마다 어떤 옷을 쓰라고 알려 주는 설명 */
export const labelOf = (name: string, category: string, color?: string) => `${name} (${category}${color ? `, color: ${color}` : ""})`;

/**
 * images[i]의 옷 설명이 labels[i]. styling: 입는 법 (단추, 레이어드 등). 바뀌면 다른 이미지로 친다
 */
export function useLookImage(images: string[], styling?: string, labels: string[] = []) {
  const usable = images.filter(Boolean);
  const usableLabels = images.flatMap((img, i) => (img ? [labels[i] ?? ""] : []));
  const sig = usable.join("\n");
  // [입는 법을 넣은 키, 사진만의 키] — 입는 법이 생기기 전에 만든 이미지도 그대로 보여 준다
  const [keys, setKeys] = useState<[string, string]>();
  const [error, setError] = useState<string>();
  useSyncExternalStore(
    (cb) => (subs.add(cb), () => void subs.delete(cb)),
    () => ver,
    () => 0,
  );
  useEffect(() => {
    loadKnown();
    const imgs = sig.split("\n");
    if (imgs.length >= 2) void Promise.all([keyOf(imgs, styling), keyOf(imgs)]).then(setKeys);
  }, [sig, styling]);

  async function make(force = false) {
    if (!keys) return;
    const want = keys[0];
    setError(undefined);
    pending.add(want);
    notify();
    try {
      const r = await fetch("/api/lookimage", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ images: usable, labels: usableLabels, styling, force }) });
      const j = (await r.json()) as { url?: string; error?: string };
      const u = j.url ? new URL(j.url, location.href).searchParams : undefined;
      const k = u?.get("k");
      if (k) known.set(k, Number(u?.get("v") ?? 0));
      else setError(j.error ?? "이미지를 만들지 못했어요");
    } catch {
      // 앱을 닫거나 새로 고쳐 끊긴 경우에도 서버는 계속 만든다. 다음에 목록을 받으면 보인다
      setError("연결이 끊겼어요. 서버에서는 계속 만들고 있으니 잠시 뒤에 다시 열어 보세요");
    } finally {
      pending.delete(want);
      notify();
    }
  }

  const have = keys?.find((k) => known.has(k));
  return {
    url: have ? `/api/lookimage?k=${have}&v=${known.get(have) ?? 0}` : null,
    can: usable.length >= 2,
    state: (keys && pending.has(keys[0]) ? "loading" : error ? { error } : "idle") as "idle" | "loading" | { error: string },
    make,
  };
}

/** 아직 이미지가 없을 때 만들기 버튼. redo면 이미 있을 때 다시 만들기 버튼 */
export function LookImageButton({ li, redo = false, className = "" }: { li: LookImageState; redo?: boolean; className?: string }) {
  if (!li.can || !!li.url !== redo) return null;
  return (
    <div className={className}>
      <button
        onClick={() => li.make(redo)}
        disabled={li.state === "loading"}
        className="min-h-10 w-full rounded-full border border-line text-[0.8125rem] font-semibold disabled:opacity-60"
      >
        {li.state === "loading" ? "AI 착장 이미지 만드는 중… (30초~1분)" : redo ? "AI 이미지 다시 만들기" : "AI 착장 이미지 만들기"}
      </button>
      {typeof li.state === "object" && <p className="mt-1 text-center text-[0.75rem] text-warn">{li.state.error}</p>}
    </div>
  );
}

/** 카드 위쪽 그림: AI 이미지가 있으면 그것, 없으면 대신 보여 줄 것(옷 사진 보드) */
export function LookVisual({ li, fallback }: { li: LookImageState; fallback: React.ReactNode }) {
  if (!li.url) return <>{fallback}</>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={li.url} alt="AI 착장 이미지" loading="lazy" className="aspect-[4/5] w-full rounded-[18px] bg-panel object-cover object-top" />;
}
