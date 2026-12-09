"use client";
import { useEffect } from "react";

export function Page({ title, right, children }: { title: string; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <main className="pt-safe mx-auto max-w-xl px-4 pb-28">
      <header className="flex items-end justify-between gap-3 pb-3 pt-2">
        <h1 className="text-[28px] font-bold leading-tight tracking-tight">{title}</h1>
        {right}
      </header>
      {children}
    </main>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-3xl bg-card p-4 shadow-[0_1px_0_var(--line)] ${className}`}>{children}</section>;
}

export function Chip({ on, onClick, children }: { on?: boolean; onClick?: () => void; children: React.ReactNode }) {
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

export function Button({ children, variant = "primary", className = "", ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "accent" }) {
  const v = variant === "primary" ? "bg-ink text-bg" : variant === "accent" ? "bg-ac text-white" : "bg-panel text-ink";
  return (
    <button {...rest} className={`min-h-11 rounded-2xl px-4 text-[15px] font-semibold disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-ac ${v} ${className}`}>
      {children}
    </button>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[13px] text-mute">{label}</span>
      {children}
    </label>
  );
}

export const inputCls = "h-11 w-full rounded-xl border border-line bg-card px-3 text-ink outline-none focus:border-ac";

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40" onClick={onClose} role="dialog" aria-modal aria-label={title}>
      <div className="pb-safe max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-bg px-4 pt-3" onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" />
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button onClick={onClose} className="min-h-11 px-2 text-mute" aria-label="닫기">
            닫기
          </button>
        </div>
        {children}
        <div className="h-4" />
      </div>
    </div>
  );
}

export function Seg<T extends string | number>({ value, options, onChange }: { value: T; options: { v: T; label: string }[]; onChange: (v: T) => void }) {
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
