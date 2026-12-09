"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/today", label: "오늘", d: "M12 3v2M12 19v2M5 12H3M21 12h-2M6.3 6.3 4.9 4.9M19.1 19.1l-1.4-1.4M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" },
  { href: "/closet", label: "옷장", d: "M12 6a2 2 0 1 1 2 2c-1 0-2 .8-2 2v1M12 11 3 17.5c-.8.6-.4 1.5.5 1.5h17c.9 0 1.3-.9.5-1.5L12 11Z" },
  { href: "/groom", label: "그루밍", d: "M8 3v6a4 4 0 0 0 8 0V3M12 13v8M9 21h6" },
  { href: "/workout", label: "운동", d: "M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10" },
  { href: "/shop", label: "쇼핑", d: "M5 8h14l-1 12H6L5 8ZM9 8V6a3 3 0 0 1 6 0v2" },
];

export function TabBar() {
  const path = usePathname();
  return (
    <nav className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/90 backdrop-blur-md">
      <ul className="mx-auto flex max-w-xl justify-around px-2 pt-1.5">
        {TABS.map((t) => {
          const on = path.startsWith(t.href);
          return (
            <li key={t.href}>
              <Link href={t.href} className={`flex min-h-11 min-w-14 flex-col items-center gap-0.5 px-2 text-[11px] ${on ? "font-semibold text-ink" : "text-mute"}`} aria-current={on ? "page" : undefined}>
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={on ? 2 : 1.6} strokeLinecap="round" strokeLinejoin="round">
                  <path d={t.d} />
                </svg>
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
