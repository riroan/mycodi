/**
 * 헤어 스타일 실루엣. 얼굴은 표정 없이 두고 머리 모양만 구분되게 그린다.
 * viewBox 80x80, 얼굴 중심 (40, 44).
 */
const HAIR: Record<string, string> = {
  // 앞머리를 눈썹 위로 내린 둥근 실루엣
  dandy: "M24 42C22 24 30 16 40 16s18 8 16 26l-2-6c-4-2-8-3-14-2-6-1-10 0-14 2z",
  // 6:4 가르마, 앞머리 볼륨
  "part-perm": "M23 44c-3-18 7-30 18-29 11 0 19 10 16 29-1-8-4-12-8-13-3-1-5 3-6 6-2-5-7-7-12-6-4 1-6 5-8 13z",
  // 옆으로 흐르는 앞머리, 귀를 덮는 옆머리
  leaf: "M22 48c-3-22 8-34 19-33 12 0 20 11 17 33-1-8-3-12-6-13-6-1-12 2-18 5 6-6 10-9 12-10-10 0-18 3-24 18z",
  // 이마를 드러낸 짧은 아이비리그
  ivy: "M25 40c-1-14 6-22 16-22 9 0 15 7 14 22l-1-6c-1-4-3-6-6-7-5-1-11-1-16 0-3 1-5 3-6 7z",
  // 일자로 짧게 자른 크롭
  crop: "M25 38c0-13 6-18 15-18s15 5 15 18l-1-6H26z",
  // 한쪽 앞머리를 쉼표처럼 말아 내림
  comma: "M24 42C22 24 30 16 40 16s18 8 16 26c-1-6-4-8-8-7-4 1-4 5-1 5-5 2-7-4-9-6-4-1-10 0-14 8z",
  // 뒤로 넘긴 슬릭백
  slick: "M25 40c-1-15 6-24 16-24s16 9 14 24c-1-8-3-12-7-14-4-2-12-2-16 0-4 2-6 6-7 14z",
  // 물결 앞머리의 쉐도우펌
  shadow: "M23 44c-3-19 7-29 18-29s19 10 16 29c-1-6-3-8-5-7-2-2-4 1-6 0-2-2-4 1-6 0-2-2-4 1-6 0-2-2-4 1-6 0-2-1-4 2-5 7z",
};

const LINES: Record<string, string> = {
  slick: "M31 22c4-2 14-2 18 0M30 26c5-2 15-2 20 0",
  ivy: "M33 22c3-1 9-1 12 1",
  "part-perm": "M43 17c0 6 0 12 0 20",
};

export function HairArt({ style, className = "" }: { style: string; className?: string }) {
  const hair = HAIR[style] ?? HAIR.dandy!;
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden>
      <path d="M14 80c2-10 12-14 26-14s24 4 26 14z" fill="var(--color-line, #ddd)" />
      <rect x="34" y="56" width="12" height="12" rx="4" fill="#d9b18e" />
      <path d="M24.5 42C24 27 31 20.5 40 20.5S56 27 55.5 42z" fill="#2b2522" />
      <circle cx="25.5" cy="46" r="3.5" fill="#e3bb98" />
      <circle cx="54.5" cy="46" r="3.5" fill="#e3bb98" />
      <ellipse cx="40" cy="44" rx="15" ry="18" fill="#efcdae" />
      <path d={hair} fill="#2b2522" />
      {LINES[style] && <path d={LINES[style]} fill="none" stroke="#5a4c44" strokeWidth="1" strokeLinecap="round" />}
    </svg>
  );
}
