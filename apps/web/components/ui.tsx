"use client";
import { useEffect, useRef } from "react";

/** 열려 있는 시트 수 (겹쳐 열려도 스크롤 잠금을 올바르게 풀기 위해) */
let openSheets = 0;
import { createPortal } from "react-dom";

export function Page({
  title,
  right,
  sub,
  children,
}: {
  title: string;
  right?: React.ReactNode;
  /** 제목 아래 줄 (세그먼트, 설명 등) */
  sub?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main className="pt-safe page-in mx-auto max-w-xl px-4 pb-32 lg:max-w-6xl lg:px-10 lg:pb-16 lg:pt-10">
      <header className="pb-4 pt-2 lg:pb-6">
        <div className="flex items-end justify-between gap-3">
          <h1 className="text-[1.875rem] font-bold leading-tight tracking-[-0.02em] lg:text-[2.5rem]">
            {title}
          </h1>
          {right && (
            <div className="flex shrink-0 items-center gap-2">{right}</div>
          )}
        </div>
        {sub && <div className="mt-3">{sub}</div>}
      </header>
      {children}
    </main>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-[24px] border border-line/70 bg-card p-4 lg:p-5 ${className}`}
    >
      {children}
    </section>
  );
}

export function SectionTitle({
  children,
  right,
}: {
  children: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <div className="mb-2.5 mt-7 flex items-baseline justify-between gap-3 first:mt-0">
      <h2 className="text-[1.1875rem] font-bold tracking-tight">{children}</h2>
      {right}
    </div>
  );
}

export function Empty({
  title,
  body,
  action,
}: {
  title: string;
  body?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-[24px] border border-dashed border-line px-6 py-10 text-center">
      <p className="text-[1.0625rem] font-semibold">{title}</p>
      {body && (
        <p className="mx-auto mt-1 max-w-sm text-[0.875rem] text-mute">{body}</p>
      )}
      {action && <div className="mt-4 flex justify-center gap-2">{action}</div>}
    </div>
  );
}

export function Chip({
  on,
  onClick,
  children,
}: {
  on?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`min-h-9 shrink-0 rounded-full px-3.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-ac ${on ? "bg-ink text-bg" : "bg-panel text-ink"}`}
    >
      {children}
    </button>
  );
}

export function Button({
  children,
  variant = "primary",
  className = "",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "accent";
}) {
  const v =
    variant === "primary"
      ? "bg-ink text-bg"
      : variant === "accent"
        ? "bg-ac text-onac"
        : "bg-panel text-ink";
  return (
    <button
      {...rest}
      className={`min-h-11 rounded-2xl px-4 text-[0.9375rem] font-semibold disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-ac ${v} ${className}`}
    >
      {children}
    </button>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[0.8125rem] text-mute">{label}</span>
      {children}
    </label>
  );
}

export const inputCls =
  "h-11 w-full rounded-xl border border-line bg-card px-3 text-ink outline-none focus:border-ac";

/*
 * 시트를 닫는 탭 바로 뒤의 두 번째 탭(더블 탭)이 시트 아래에 있던 하단 탭 바를 누르지 않게,
 * 닫히고 잠깐은 탭 바 클릭을 삼킨다.
 */
let sheetClosedAt = 0;
let guardOn = false;
function installGhostGuard() {
  if (guardOn || typeof document === "undefined") return;
  guardOn = true;
  const swallow = (e: Event) => {
    // 시트 저장 버튼 바로 아래에 있는 하단 탭 바·사이드바 이동만 막는다 (다른 버튼은 바로 눌려야 한다)
    const onNav = e.target instanceof Element && !!e.target.closest("nav");
    if (onNav && openSheets === 0 && Date.now() - sheetClosedAt < 400) {
      e.preventDefault();
      e.stopPropagation();
    }
  };
  document.addEventListener("click", swallow, true);
}

export function Sheet({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    // 열리면 시트 안으로 포커스, 닫히면 원래 자리로
    requestAnimationFrame(() => {
      if (panel.current && !panel.current.contains(document.activeElement)) panel.current.focus({ preventScroll: true });
    });
    const onKey = (e: KeyboardEvent) => {
      // 가장 위에 있는 시트만 반응
      const sheets = document.querySelectorAll("[data-sheet]");
      if (sheets[sheets.length - 1] !== panel.current) return;
      if (e.key === "Escape") closeRef.current();
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0]!;
        const last = f[f.length - 1]!;
        if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    installGhostGuard();
    openSheets++;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      openSheets = Math.max(0, openSheets - 1);
      sheetClosedAt = Date.now();
      if (!openSheets) document.body.style.overflow = "";
      prev?.focus?.({ preventScroll: true });
    };
  }, [open]);
  if (!open || typeof document === "undefined") return null;
  return createPortal(
    <div
      className="backdrop-in fixed inset-0 z-40 flex items-end justify-center bg-black/40 lg:items-center lg:p-8"
      onClick={onClose}
      role="dialog"
      aria-modal
      aria-label={title}
    >
      <div
        ref={panel}
        data-sheet=""
        tabIndex={-1}
        className={`sheet-in pb-safe max-h-[90dvh] outline-none w-full max-w-xl overflow-y-auto rounded-t-[28px] bg-bg px-4 pt-3 ${wide ? "lg:max-w-4xl" : "lg:max-w-lg"} lg:rounded-[28px] lg:px-6 lg:pb-6 lg:pt-5`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line lg:hidden" />
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button
            onClick={onClose}
            className="min-h-11 px-2 text-mute"
            aria-label="닫기"
          >
            닫기
          </button>
        </div>
        {children}
        <div className="h-4" />
      </div>
    </div>,
    document.body,
  );
}

export function Seg<T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { v: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex gap-1 rounded-2xl bg-panel p-1">
      {options.map((o) => (
        <button
          key={String(o.v)}
          type="button"
          onClick={() => onChange(o.v)}
          aria-pressed={value === o.v}
          className={`min-h-9 flex-1 rounded-xl text-sm ${value === o.v ? "bg-card font-semibold shadow-sm" : "text-mute"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
