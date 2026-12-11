"use client";
import { useEffect, useState } from "react";
import { Button } from "./ui";

/** 코디의 옷 사진들로 AI 착장 이미지를 만든다. 한 번 만든 조합은 서버에 저장돼 바로 다시 보인다. */
export function LookImage({ images }: { images: string[] }) {
  const usable = images.filter(Boolean);
  const body = (dry: boolean) => JSON.stringify({ images: usable, dry });
  const [url, setUrl] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "loading" | { error: string }>("idle");

  useEffect(() => {
    if (usable.length < 2) return;
    fetch("/api/lookimage", { method: "POST", headers: { "Content-Type": "application/json" }, body: body(true) })
      .then((r) => r.json())
      .then((j: { url?: string | null }) => setUrl(j.url ?? null))
      .catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usable.join("\n")]);

  async function make() {
    setState("loading");
    try {
      const r = await fetch("/api/lookimage", { method: "POST", headers: { "Content-Type": "application/json" }, body: body(false) });
      const j = (await r.json()) as { url?: string; error?: string };
      if (j.url) {
        setUrl(j.url);
        setState("idle");
      } else setState({ error: j.error ?? "이미지를 만들지 못했어요" });
    } catch {
      setState({ error: "서버에 연결하지 못했어요" });
    }
  }

  if (usable.length < 2) return null;
  if (url)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="AI 착장 이미지" className="w-full rounded-[20px] bg-panel" />;
  return (
    <div className="space-y-1.5">
      <Button variant="ghost" className="w-full" disabled={state === "loading"} onClick={make}>
        {state === "loading" ? "착장 이미지 만드는 중… (1분쯤)" : "AI 착장 이미지 만들기 (약 100원)"}
      </Button>
      {typeof state === "object" && <p className="text-center text-[13px] text-warn">{state.error}</p>}
    </div>
  );
}
