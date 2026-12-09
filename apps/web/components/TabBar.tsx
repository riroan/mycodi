"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";
import { TABS, isActive } from "./nav";

/** 휴대폰·PWA 하단 탭. 데스크톱(lg)에서는 사이드바로 바뀐다. */
export function TabBar() {
  const path = usePathname();
  return (
    <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/85 backdrop-blur-xl lg:hidden" aria-label="주 메뉴">
      <ul className="mx-auto flex max-w-xl justify-around px-2 pt-1.5">
        {TABS.map((t) => {
          const on = isActive(path, t);
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                className={`flex min-h-12 min-w-14 flex-col items-center gap-0.5 px-2 text-[11px] transition-colors ${on ? "font-semibold text-ink" : "text-mute"}`}
                aria-current={on ? "page" : undefined}
              >
                <span className={`grid h-7 w-12 place-items-center rounded-full transition-colors ${on ? "bg-acbg text-ac" : ""}`}>
                  <Icon d={t.icon} className="h-[22px] w-[22px]" strokeWidth={on ? 2 : 1.6} />
                </span>
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
