"use client";
import { useRef, useState } from "react";
import { Button, Sheet } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { useOotd } from "@/lib/data";
import { resizeImage } from "@/lib/image";

function useOotdPhoto(date: string) {
  const [map, setMap] = useOotd();
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const src = map[date];
  async function add(files: FileList | null) {
    const f = files?.[0];
    if (!f) return;
    try {
      const img = await resizeImage(f, 900, 0.8);
      const prev = map[date];
      setMap((m) => ({ ...m, [date]: img }));
      toast("착장 사진을 남겼어요", {
        label: "되돌리기",
        run: () =>
          setMap((m) => {
            const n = { ...m };
            if (prev) n[date] = prev;
            else delete n[date];
            return n;
          }),
      });
    } catch {
      toast("사진을 불러오지 못했어요");
    }
  }
  function remove() {
    const prev = map[date];
    setMap((m) => {
      const n = { ...m };
      delete n[date];
      return n;
    });
    if (prev) toast("사진을 지웠어요", { label: "되돌리기", run: () => setMap((m) => ({ ...m, [date]: prev })) });
  }
  const picker = (
    <input
      ref={input}
      type="file"
      accept="image/*"
      className="hidden"
      onChange={(e) => {
        void add(e.target.files);
        e.target.value = "";
      }}
    />
  );
  return { src, pick: () => input.current?.click(), remove, picker };
}

function Camera() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
      <path d="M4 8h3l1.5-2h7L17 8h3v11H4z" strokeLinejoin="round" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  );
}

/** 오늘 카드용: 사진이 없으면 '사진 남기기', 있으면 작은 미리보기 → 크게 보기 */
export function OotdButton({ date, className = "" }: { date: string; className?: string }) {
  const { src, pick, remove, picker } = useOotdPhoto(date);
  const [open, setOpen] = useState(false);
  return (
    <>
      {picker}
      {src ? (
        <button onClick={() => setOpen(true)} className={`inline-flex min-h-9 items-center gap-2 text-[0.8125rem] font-semibold ${className}`} aria-label="착장 사진 크게 보기">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="" className="size-9 rounded-lg object-cover" />
          착장 사진
        </button>
      ) : (
        <button onClick={pick} className={`inline-flex min-h-9 items-center gap-1.5 text-[0.8125rem] font-semibold text-ac ${className}`}>
          <Camera />
          착장 사진 남기기
        </button>
      )}
      <Sheet open={open} onClose={() => setOpen(false)} title="착장 사진">
        {src && (
          <div className="space-y-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="그날 입은 착장 사진" className="mx-auto max-h-[60vh] rounded-2xl object-contain" />
            <div className="grid grid-cols-2 gap-2">
              <Button variant="ghost" onClick={pick}>
                다시 찍기
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  remove();
                  setOpen(false);
                }}
              >
                지우기
              </Button>
            </div>
          </div>
        )}
      </Sheet>
    </>
  );
}

/** 착용 기록 화면용: 사진이 있으면 크게, 없으면 남기기 버튼 */
export function OotdPanel({ date, className = "" }: { date: string; className?: string }) {
  const { src, pick, remove, picker } = useOotdPhoto(date);
  return (
    <div className={className}>
      {picker}
      {src ? (
        <figure className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="그날 입은 착장 사진" className="max-h-[420px] w-full rounded-2xl bg-panel object-contain" />
          <div className="absolute bottom-2 right-2 flex gap-1.5">
            <button onClick={pick} className="min-h-9 rounded-full bg-card/90 px-3 text-[0.75rem] font-semibold backdrop-blur">
              바꾸기
            </button>
            <button onClick={remove} className="min-h-9 rounded-full bg-card/90 px-3 text-[0.75rem] font-semibold backdrop-blur">
              지우기
            </button>
          </div>
        </figure>
      ) : (
        <button onClick={pick} className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-line text-[0.8125rem] font-semibold text-mute hover:bg-panel">
          <Camera />
          그날 착장 사진 남기기
        </button>
      )}
    </div>
  );
}
