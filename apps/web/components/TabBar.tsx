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
      <ul className="mx-auto flex max-w-xl px-2 py-1">
        {TABS.map((t) => {
          const on = isActive(path, t);
          return (
            <li key={t.href} className="flex-1">
              <Link
                href={t.href}
                title={t.label}
                className={`flex min-h-12 items-center justify-center transition-colors ${on ? "text-ink" : "text-mute"}`}
                aria-current={on ? "page" : undefined}
              >
                <span className={`grid h-[36px] w-[56px] max-w-full place-items-center rounded-full transition-colors ${on ? "bg-acbg text-ac" : ""}`}>
                  <Icon d={t.icon} className="h-[24px] w-[24px]" strokeWidth={on ? 2 : 1.6} />
                </span>
                <span className="sr-only">{t.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
