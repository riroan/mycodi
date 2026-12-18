"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/care", label: "한눈에" },
  { href: "/care/skin", label: "피부" },
  { href: "/care/hair", label: "헤어" },
  { href: "/care/workout", label: "운동" },
  { href: "/care/body", label: "몸" },
  { href: "/care/sleep", label: "수면" },
  { href: "/care/routine", label: "주기" },
];

/** 휴대폰에서 관리 탭 안의 피부·헤어·운동 전환. 데스크톱은 사이드바에 있어 숨긴다. */
export function CareNav() {
  const path = usePathname();
  return (
    <div className="flex gap-1 rounded-2xl bg-panel p-1 lg:hidden">
      {ITEMS.map((i) => {
        const on = i.href === "/care" ? path === "/care" : path.startsWith(i.href);
        return (
          <Link key={i.href} href={i.href} aria-current={on ? "page" : undefined} className={`flex min-h-10 flex-1 items-center justify-center rounded-xl text-[0.8125rem] sm:text-[0.9375rem] ${on ? "bg-card font-semibold shadow-sm" : "text-mute"}`}>
            {i.label}
          </Link>
        );
      })}
    </div>
  );
}
