"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "./Icon";
import { ItemThumb } from "./ItemThumb";
import { ICONS, SIDEBAR } from "./nav";
import { useCloset } from "@/lib/data";
import type { Item } from "@mycodi/engine";

const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
/** "수면 기록" → "ㅅㅁ ㄱㄹ" */
function chosung(s: string) {
  let out = "";
  for (const ch of s) {
    const c = ch.charCodeAt(0) - 0xac00;
    out += c >= 0 && c < 11172 ? CHO[Math.floor(c / 588)] : ch;
  }
  return out;
}
const norm = (s: string) => s.toLowerCase().replace(/\s+/g, "");

interface Entry {
  key: string;
  label: string;
  sub?: string;
  href: string;
  icon?: string;
  item?: Item;
  words?: string;
}

const ACTIONS: Entry[] = [
  { key: "a-sleep", label: "수면 기록하기", href: "/care/sleep", icon: ICONS.sleep, words: "잠" },
  { key: "a-weight", label: "몸무게 기록하기", href: "/care/body", icon: ICONS.body, words: "체중 허리 단백질 물" },
  { key: "a-lift", label: "운동 세트 기록", href: "/care/workout", icon: ICONS.workout, words: "헬스 벤치 스쿼트" },
  { key: "a-stretch", label: "스트레칭 하기", href: "/care/workout", icon: ICONS.workout, words: "몸풀기 쿨다운 정리운동" },
  { key: "a-wear", label: "오늘 입은 옷 기록", href: "/today", icon: ICONS.today, words: "착용 코디" },
  { key: "a-add", label: "옷 추가하기", href: "/closet?add=1", icon: ICONS.closet, words: "등록" },
  { key: "a-morning", label: "아침 준비 시간표", href: "/care/routine", icon: ICONS.today, words: "기상 출근 알람 루틴" },
  { key: "a-wash", label: "빨래할 옷 보기", href: "/closet?wash=1", icon: ICONS.closet, words: "세탁 바구니" },
  { key: "a-dresscode", label: "드레스코드 해석 (스마트 캐주얼·하객룩…)", href: "/looks?code=1", icon: ICONS.looks, words: "드레스코드 스마트캐주얼 세미포멀 비즈니스캐주얼 하객 결혼식 조문 장례식 꾸안꾸 정장" },
  { key: "a-label", label: "세탁 기호 읽기 (라벨 해독)", href: "/closet?label=1", icon: ICONS.closet, words: "세탁 라벨 기호 표시 드라이 손세탁 건조기 다림질 표백 택" },
  { key: "a-stain", label: "얼룩 응급처치 (커피·기름·와인…)", href: "/closet?stain=1", icon: ICONS.closet, words: "얼룩 커피 와인 기름 볼펜 피 땀 누런 선크림 껌 흙 세탁 빼기" },
  { key: "a-sell", label: "안 입는 옷 정리 (중고 시세)", href: "/closet?sell=1", icon: ICONS.closet, words: "중고 판매 번개 당근 처분 정리" },
  { key: "a-orders", label: "주문·배송 보기", href: "/shop?orders=1", icon: ICONS.shop, words: "택배 반품 배송조회" },
  { key: "a-cal", label: "캘린더 일정 가져오기", href: "/plan?cal=1", icon: ICONS.plan, words: "ics 일정 스케줄 회의" },
  { key: "a-steps", label: "걸음 수 기록", href: "/care", icon: ICONS.body, words: "만보 산책 걷기" },
  { key: "a-cream", label: "크림 고르기 (수분·장벽·진정·아이·핸드…)", href: "/care/skin", icon: ICONS.skin, words: "보습 수분크림 장벽크림 시카 아이크림 핸드크림 쉐이빙 애프터쉐이브 톤업 나이트" },
  { key: "a-caf", label: "카페인 계산기 (오늘 커피 몇 시까지?)", href: "/care/sleep", icon: ICONS.sleep, words: "커피 카페인 아메리카노 에너지드링크 부스터 반감기 잠" },
  { key: "a-sun", label: "선크림 덧바르기 (자외선·다음 시각)", href: "/care/skin", icon: ICONS.skin, words: "선크림 자외선 uv 썬크림 선스틱 덧바르기 재도포" },
  { key: "a-hairday", label: "머리 지수 (오늘 습도·바람에 머리 버틸까?)", href: "/care/hair", icon: ICONS.hair, words: "머리 지수 습도 부스스 볼륨 왁스 스프레이 드라이 바람" },
  { key: "a-hairline", label: "헤어라인 체크 (M자·정수리 변화 기록)", href: "/care/hair", icon: ICONS.hair, words: "탈모 M자 정수리 헤어라인 노우드 두피 머리 빠짐" },
  { key: "a-glasses", label: "안경테 고르기 (얼굴형·퍼스널 컬러)", href: "/care/hair", icon: ICONS.hair, words: "안경 안경테 뿔테 무테 보잉 웰링턴 보스턴 라운드 얼굴형" },
  { key: "a-goal", label: "목표 세우기", href: "/care/body", icon: ICONS.body, words: "감량 증량 목표체중" },
  { key: "a-event", label: "중요한 날 준비 (면접·소개팅)", href: "/care/routine", icon: ICONS.cycle, words: "면접 소개팅 데이트 결혼식 하객 촬영 디데이" },
  { key: "a-trip", label: "여행 짐 싸기", href: "/trip", icon: ICONS.plan, words: "출장 캐리어 패킹" },
  { key: "a-report", label: "주간 리포트 공유", href: "/report", icon: ICONS.report, words: "점수" },
  { key: "a-backup", label: "백업·복원 (내 정보)", href: "/me", icon: ICONS.me, words: "백업 내보내기 복원 설정 파일" },
  { key: "a-health", label: "건강 앱에서 가져오기 (걸음·수면·체중·달리기)", href: "/me", icon: ICONS.me, words: "건강 애플 헬스 아이폰 단축어 걸음 수면 체중 달리기 동기화 가져오기" },
  { key: "a-profile", label: "키·몸무게·추위·회사 복장", href: "/me", icon: ICONS.me, words: "키 몸무게 체중 추위 더위 복장 프로필 내 정보" },
  { key: "a-alerts", label: "오늘 화면 알림 켜고 끄기", href: "/me", icon: ICONS.me, words: "알림 설정 끄기 켜기" },
  { key: "a-tone", label: "퍼스널 컬러 체크", href: "/me", icon: ICONS.me, words: "퍼스널 컬러 톤 웜톤 쿨톤 봄 여름 가을 겨울 체크" },
  { key: "a-wish", label: "찜한 상품", href: "/shop?tab=wish", icon: ICONS.shop, words: "찜 위시 관심 하트 가격" },
  { key: "a-budget", label: "이번 달 옷 예산", href: "/shop", icon: ICONS.shop, words: "예산 옷값 지출 이번달 돈" },
];

function matches(e: Entry, q: string) {
  if (!q) return true;
  const hay = norm(`${e.label} ${e.sub ?? ""} ${e.words ?? ""}`);
  const nq = norm(q);
  return hay.includes(nq) || chosung(hay).includes(nq);
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const [closet] = useCloset();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("mycodi:search", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mycodi:search", onOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQ("");
      setSel(0);
      requestAnimationFrame(() => input.current?.focus());
    }
  }, [open]);

  const groups = useMemo(() => {
    const pages: Entry[] = SIDEBAR.flatMap((g) => g.items.map((it) => ({ key: it.href, label: it.label, sub: g.title, href: it.href, icon: it.icon })));
    const items: Entry[] = closet.map((i) => ({ key: i.id, label: i.name, sub: i.source?.mall, href: `/closet?item=${i.id}`, item: i, words: `${i.colors.join(" ")} ${i.sub}` }));
    const out = [
      { title: "바로 하기", list: ACTIONS.filter((e) => matches(e, q)).slice(0, q ? 4 : 3) },
      { title: "화면", list: pages.filter((e) => matches(e, q)).slice(0, q ? 6 : 15) },
      { title: "옷장", list: q ? items.filter((e) => matches(e, q)).slice(0, 6) : [] },
    ];
    return out.filter((g) => g.list.length);
  }, [closet, q]);
  const flat = groups.flatMap((g) => g.list);

  useEffect(() => setSel(0), [q]);
  useEffect(() => {
    listRef.current?.querySelector(`[data-i="${sel}"]`)?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  function go(e: Entry | undefined) {
    if (!e) return;
    setOpen(false);
    router.push(e.href);
    if (e.item) window.dispatchEvent(new CustomEvent("mycodi:item", { detail: e.item.id }));
    if (e.href.endsWith("?add=1")) window.dispatchEvent(new Event("mycodi:add-item"));
    if (e.href.endsWith("?wash=1")) window.dispatchEvent(new Event("mycodi:wash"));
    const tab = e.href.match(/^\/shop\?tab=(\w+)/)?.[1];
    if (tab) window.dispatchEvent(new CustomEvent("mycodi:shop-tab", { detail: tab }));
    if (e.href.endsWith("?code=1")) window.dispatchEvent(new Event("mycodi:dresscode"));
    if (e.href.endsWith("?label=1")) window.dispatchEvent(new Event("mycodi:label"));
    if (e.href.endsWith("?stain=1")) window.dispatchEvent(new Event("mycodi:stain"));
    if (e.href.endsWith("?sell=1")) window.dispatchEvent(new Event("mycodi:sell"));
    if (e.href.endsWith("?orders=1")) window.dispatchEvent(new Event("mycodi:orders"));
    if (e.href.endsWith("?cal=1")) window.dispatchEvent(new Event("mycodi:cal"));
  }

  if (!open) return null;
  let idx = -1;
  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center bg-black/40 px-4 pt-[12vh] backdrop-blur-[2px]" onClick={() => setOpen(false)}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="검색"
        className="w-full max-w-lg overflow-hidden rounded-3xl border border-line bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
          else if (e.key === "ArrowDown") {
            e.preventDefault();
            setSel((s) => Math.min(flat.length - 1, s + 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setSel((s) => Math.max(0, s - 1));
          } else if (e.key === "Enter" && !e.nativeEvent.isComposing) {
            e.preventDefault();
            go(flat[sel]);
          }
        }}
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-mute" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="화면, 할 일, 옷 이름 (초성도 돼요)"
            className="h-14 min-w-0 flex-1 bg-transparent text-[1rem] outline-none placeholder:text-mute"
            role="combobox"
            aria-expanded="true"
            aria-controls="cmdk-list"
            aria-activedescendant={flat[sel] ? `cmdk-${sel}` : undefined}
          />
          <kbd className="hidden rounded-md border border-line px-1.5 py-0.5 text-[0.6875rem] text-mute sm:block">esc</kbd>
        </div>
        <ul ref={listRef} id="cmdk-list" role="listbox" className="max-h-[56vh] overflow-y-auto p-2">
          {groups.map((g) => (
            <li key={g.title} role="presentation">
              <p className="px-3 pb-1 pt-2 text-[0.75rem] font-semibold text-mute">{g.title}</p>
              <ul role="presentation">
                {g.list.map((e) => {
                  idx++;
                  const i = idx;
                  return (
                    <li
                      key={e.key}
                      id={`cmdk-${i}`}
                      data-i={i}
                      role="option"
                      aria-selected={sel === i}
                      onMouseMove={() => setSel(i)}
                      onClick={() => go(e)}
                      className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 py-1.5 ${sel === i ? "bg-panel" : ""}`}
                    >
                      {e.item ? (
                        <ItemThumb item={e.item} className="h-9 w-8 shrink-0 rounded-lg" />
                      ) : (
                        <Icon d={e.icon ?? ICONS.today} className="h-5 w-5 shrink-0 text-mute" />
                      )}
                      <span className="min-w-0 flex-1 truncate text-[0.9375rem]">{e.label}</span>
                      {e.sub && <span className="shrink-0 text-[0.75rem] text-mute">{e.sub}</span>}
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
          {!flat.length && <li className="px-3 py-8 text-center text-[0.875rem] text-mute">“{q}”에 맞는 게 없어요</li>}
        </ul>
      </div>
    </div>
  );
}
