"use client";
import { useEffect, useState, useSyncExternalStore } from "react";

/*
 * AI 착장 이미지: 코디의 옷 사진들로 만든 전신 사진. 서버(/api/lookimage)에 사진 조합별로 저장돼 있다.
 * 키는 서버와 같게 sha256(사진 주소들) 앞 32자.
 */
let known = new Set<string>();
let knownP: Promise<void> | undefined;
let ver = 0;
const subs = new Set<() => void>();
const notify = () => (ver++, subs.forEach((f) => f()));

function loadKnown() {
  knownP ??= fetch("/api/lookimage")
    .then((r) => r.json())
    .then((j: { keys?: string[] }) => void (known = new Set(j.keys ?? [])))
    .catch(() => undefined)
    .finally(notify);
}

async function keyOf(images: string[], styling?: string): Promise<string> {
  const text = images.join("\n") + (styling ? `\n#${styling}` : "");
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

export type LookImageState = ReturnType<typeof useLookImage>;

/** styling: 입는 법 (단추, 레이어드 등). 바뀌면 다른 이미지로 친다 */
export function useLookImage(images: string[], styling?: string) {
  const usable = images.filter(Boolean);
  const sig = usable.join("\n");
  const [key, setKey] = useState<string>();
  const [state, setState] = useState<"idle" | "loading" | { error: string }>("idle");
  useSyncExternalStore(
    (cb) => (subs.add(cb), () => void subs.delete(cb)),
    () => ver,
    () => 0,
  );
  useEffect(() => {
    loadKnown();
    if (sig.split("\n").length >= 2) void keyOf(sig.split("\n"), styling).then(setKey);
  }, [sig, styling]);

  async function make() {
    setState("loading");
    try {
      const r = await fetch("/api/lookimage", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ images: usable, styling }) });
      const j = (await r.json()) as { url?: string; error?: string };
      const k = j.url?.split("k=")[1];
      if (!k) return setState({ error: j.error ?? "이미지를 만들지 못했어요" });
      known.add(k);
      notify();
      setState("idle");
    } catch {
      setState({ error: "서버에 연결하지 못했어요" });
    }
  }

  return {
    url: key && known.has(key) ? `/api/lookimage?k=${key}` : null,
    can: usable.length >= 2,
    state,
    make,
  };
}

/** 아직 이미지가 없을 때 만들기 버튼 */
export function LookImageButton({ li, className = "" }: { li: LookImageState; className?: string }) {
  if (li.url || !li.can) return null;
  return (
    <div className={className}>
      <button
        onClick={li.make}
        disabled={li.state === "loading"}
        className="min-h-10 w-full rounded-full border border-line text-[13px] font-semibold disabled:opacity-60"
      >
        {li.state === "loading" ? "AI 착장 이미지 만드는 중… (30초~1분)" : "AI 착장 이미지 만들기 (약 100원)"}
      </button>
      {typeof li.state === "object" && <p className="mt-1 text-center text-[12px] text-warn">{li.state.error}</p>}
    </div>
  );
}

/** 카드 위쪽 그림: AI 이미지가 있으면 그것, 없으면 대신 보여 줄 것(옷 사진 보드) */
export function LookVisual({ li, fallback }: { li: LookImageState; fallback: React.ReactNode }) {
  if (!li.url) return <>{fallback}</>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={li.url} alt="AI 착장 이미지" loading="lazy" className="aspect-[4/5] w-full rounded-[18px] bg-panel object-cover object-top" />;
}
