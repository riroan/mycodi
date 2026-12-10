export interface NavItem {
  href: string;
  label: string;
  icon: string;
  /** 이 경로로 시작하면 활성 */
  match?: string;
  /** 하위 경로는 활성으로 보지 않음 */
  exact?: boolean;
  /** 이 경로들에서도 활성 (탭바에 없는 화면) */
  also?: string[];
}

export const ICONS = {
  today: "M12 3v2M12 19v2M5 12H3M21 12h-2M6.3 6.3 4.9 4.9M19.1 19.1l-1.4-1.4M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z",
  closet: "M12 6a2 2 0 1 1 2 2c-1 0-2 .8-2 2v1M12 11 3 17.5c-.8.6-.4 1.5.5 1.5h17c.9 0 1.3-.9.5-1.5L12 11Z",
  looks: "M4 5h7v7H4zM13 5h7v4h-7zM13 11h7v8h-7zM4 14h7v5H4z",
  plan: "M4 5h16v15H4zM4 9h16M8 3v4M16 3v4M7.5 13h3v4h-3zM13.5 13h3v4h-3z",
  care: "M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10Z",
  skin: "M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11Z",
  hair: "M5 20c0-9 3-15 7-15s7 6 7 15M9 9c2 1 4 1 6-1",
  workout: "M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10",
  shop: "M5 8h14l-1 12H6L5 8ZM9 8V6a3 3 0 0 1 6 0v2",
  history: "M4 6h16v14H4zM4 10h16M9 3v4M15 3v4M8 14h2M14 14h2M8 17h2",
  body: "M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1ZM8.5 11a3.5 3.5 0 0 1 7 0M12 11l1.5-2",
  report: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  sleep: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z",
  cycle: "M20 12a8 8 0 1 1-2.3-5.6M20 4v4h-4M12 8v4l3 2",
  me: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 20c1.5-4 4.5-6 8-6s6.5 2 8 6",
};

export const TABS: NavItem[] = [
  { href: "/today", label: "오늘", icon: ICONS.today, also: ["/history", "/me"] },
  { href: "/closet", label: "옷장", icon: ICONS.closet },
  { href: "/looks", label: "코디", icon: ICONS.looks, also: ["/plan", "/trip"] },
  { href: "/care", label: "관리", icon: ICONS.care, also: ["/report"] },
  { href: "/shop", label: "쇼핑", icon: ICONS.shop },
];

export const SIDEBAR: { title: string; items: NavItem[] }[] = [
  {
    title: "스타일",
    items: [
      { href: "/today", label: "오늘의 코디", icon: ICONS.today },
      { href: "/closet", label: "옷장", icon: ICONS.closet },
      { href: "/plan", label: "이번 주 코디", icon: ICONS.plan, also: ["/trip"] },
      { href: "/looks", label: "코디·룩북", icon: ICONS.looks },
      { href: "/shop", label: "쇼핑", icon: ICONS.shop },
    ],
  },
  {
    title: "관리",
    items: [
      { href: "/care", label: "오늘의 관리", icon: ICONS.care, exact: true },
      { href: "/care/skin", label: "피부", icon: ICONS.skin },
      { href: "/care/hair", label: "헤어", icon: ICONS.hair },
      { href: "/care/workout", label: "운동", icon: ICONS.workout },
      { href: "/care/body", label: "몸 기록", icon: ICONS.body },
      { href: "/care/sleep", label: "수면", icon: ICONS.sleep },
      { href: "/care/routine", label: "관리 주기", icon: ICONS.cycle },
    ],
  },
  {
    title: "기록",
    items: [
      { href: "/report", label: "주간 리포트", icon: ICONS.report },
      { href: "/history", label: "착용 기록", icon: ICONS.history },
      { href: "/me", label: "내 정보", icon: ICONS.me },
    ],
  },
];

export function isActive(path: string, item: NavItem): boolean {
  const m = item.match ?? item.href;
  if (item.also?.some((a) => path === a || path.startsWith(a + "/"))) return true;
  return path === m || (!item.exact && path.startsWith(m + "/"));
}
