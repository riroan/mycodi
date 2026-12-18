"use client";
import { useState, type RefObject } from "react";
import { useToast } from "@/components/Toast";
import { boardImage, shareOrDownload } from "@/lib/shareImage";

/** 코디 보드를 이미지로 공유/저장. boardRef는 OutfitBoard를 감싼 요소 */
export function ShareOutfitButton({ boardRef, title, sub, className = "" }: { boardRef: RefObject<HTMLElement | null>; title: string; sub: string; className?: string }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  return (
    <button
      disabled={busy}
      onClick={async () => {
        const el = boardRef.current?.firstElementChild as HTMLElement | null;
        if (!el) return;
        setBusy(true);
        try {
          const r = await shareOrDownload(await boardImage(el, title, sub), `mycodi-${Date.now()}.png`);
          if (r === "saved") toast("코디 이미지를 저장했어요");
        } catch {
          toast("이미지를 만들지 못했어요");
        } finally {
          setBusy(false);
        }
      }}
      className={`inline-flex min-h-9 items-center gap-1.5 text-[0.8125rem] font-semibold text-ac disabled:opacity-50 ${className}`}
    >
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6" />
      </svg>
      {busy ? "만드는 중…" : "이미지로 공유"}
    </button>
  );
}
