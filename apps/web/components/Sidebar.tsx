"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppGlyph } from "./AppGlyph";
import { Icon } from "./Icon";
import { SIDEBAR, isActive } from "./nav";

export function Sidebar() {
  const path = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-bg px-4 py-6 lg:flex" aria-label="주 메뉴">
      <Link href="/today" className="mb-6 flex items-center gap-2.5 px-2">
        <AppGlyph className="h-9 w-9" />
        <span className="text-[20px] font-bold tracking-tight">mycodi</span>
      </Link>
      <button
        onClick={() => window.dispatchEvent(new Event("mycodi:search"))}
        className="mb-5 flex min-h-10 items-center gap-2.5 rounded-xl border border-line px-3 text-left text-[14px] text-mute transition hover:bg-panel"
      >
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <span className="flex-1">검색</span>
        <kbd className="rounded-md border border-line px-1.5 text-[11px]">⌘K</kbd>
      </button>
      <nav className="flex-1 space-y-5 overflow-y-auto">
        {SIDEBAR.map((g) => (
          <div key={g.title}>
            <p className="mb-1.5 px-3 text-[12px] font-semibold text-mute">{g.title}</p>
            <ul className="space-y-0.5">
              {g.items.map((it) => {
                const on = isActive(path, it);
                return (
                  <li key={it.href}>
                    <Link
                      href={it.href}
                      aria-current={on ? "page" : undefined}
                      className={`flex min-h-10 items-center gap-3 rounded-xl px-3 text-[15px] transition-colors ${on ? "bg-ink font-semibold text-bg" : "text-ink hover:bg-panel"}`}
                    >
                      <Icon d={it.icon} className="h-5 w-5" strokeWidth={on ? 2 : 1.7} />
                      {it.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <p className="px-3 pt-2 text-[12px] leading-relaxed text-mute [@media(max-height:940px)]:hidden">데이터는 이 기기에만 저장됩니다.</p>
    </aside>
  );
}
