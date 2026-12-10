import { COLORS, COLOR_KEYS } from "./color";
import type { ColorKey } from "./types";
import { euRo, eulReul } from "./josa";

/**
 * 외부 API(Claude)가 없을 때 쓰는 예시 동작.
 * 사진 분류: 상품명 힌트의 낱말과 사진의 주색·가로세로 비율로 어림한다.
 * 스타일리스트: 규칙 엔진 후보 중 서로 다른 3개를 고르고 정해진 말투로 설명한다.
 */

export interface MockTag {
  isClothing: boolean;
  name: string;
  category: "outer" | "top" | "bottom" | "shoes";
  sub: string;
  colors: ColorKey[];
  warmth: number;
  formality: number;
  material: string;
  tags: string[];
}

type Kind = Omit<MockTag, "isClothing" | "colors" | "material" | "tags"> & { words: string[]; material?: string; tags?: string[] };

// 앞에 있을수록 먼저 맞춘다 (긴 낱말 우선: "트렌치 코트"가 "코트"보다 먼저)
const KINDS: Kind[] = [
  { words: ["트렌치"], name: "트렌치 코트", category: "outer", sub: "trench", warmth: 3, formality: 4 },
  { words: ["패딩", "다운", "푸퍼"], name: "패딩", category: "outer", sub: "padding", warmth: 5, formality: 2 },
  { words: ["코트"], name: "코트", category: "outer", sub: "coat", warmth: 4, formality: 4, material: "울" },
  { words: ["블레이저", "수트 재킷"], name: "블레이저", category: "outer", sub: "blazer", warmth: 3, formality: 5 },
  { words: ["블루종", "봄버", "항공"], name: "블루종", category: "outer", sub: "blouson", warmth: 3, formality: 2 },
  { words: ["가디건", "카디건"], name: "가디건", category: "outer", sub: "cardigan", warmth: 3, formality: 3 },
  { words: ["플리스", "후리스"], name: "플리스", category: "outer", sub: "fleece", warmth: 4, formality: 1 },
  { words: ["재킷", "자켓", "점퍼"], name: "재킷", category: "outer", sub: "jacket", warmth: 3, formality: 3 },
  { words: ["후드", "후디"], name: "후드티", category: "top", sub: "hoodie", warmth: 3, formality: 1 },
  { words: ["맨투맨", "스웻"], name: "맨투맨", category: "top", sub: "sweatshirt", warmth: 3, formality: 2 },
  { words: ["니트", "스웨터"], name: "니트", category: "top", sub: "knit", warmth: 3, formality: 3, material: "울" },
  { words: ["폴로", "피케"], name: "폴로 셔츠", category: "top", sub: "polo", warmth: 1, formality: 3 },
  { words: ["셔츠", "남방"], name: "셔츠", category: "top", sub: "shirt", warmth: 2, formality: 4, material: "코튼" },
  { words: ["긴팔", "롱슬리브"], name: "긴팔 티셔츠", category: "top", sub: "longsleeve", warmth: 2, formality: 2 },
  { words: ["반팔", "티셔츠", "tee"], name: "반팔 티셔츠", category: "top", sub: "tshirt", warmth: 1, formality: 2, material: "코튼" },
  { words: ["청바지", "데님", "진"], name: "청바지", category: "bottom", sub: "jeans", warmth: 2, formality: 2, material: "데님" },
  { words: ["슬랙스", "정장 바지"], name: "슬랙스", category: "bottom", sub: "slacks", warmth: 2, formality: 4 },
  { words: ["치노", "면바지"], name: "치노 팬츠", category: "bottom", sub: "chino", warmth: 2, formality: 3, material: "코튼" },
  { words: ["반바지", "쇼츠"], name: "반바지", category: "bottom", sub: "shorts", warmth: 1, formality: 1 },
  { words: ["조거", "트레이닝"], name: "조거 팬츠", category: "bottom", sub: "jogger", warmth: 2, formality: 1, tags: ["sport"] },
  { words: ["카고"], name: "카고 팬츠", category: "bottom", sub: "cargo", warmth: 2, formality: 1 },
  { words: ["러닝화", "런닝화"], name: "러닝화", category: "shoes", sub: "running", warmth: 2, formality: 1, tags: ["sport"] },
  { words: ["더비", "구두", "옥스포드"], name: "더비 슈즈", category: "shoes", sub: "derby", warmth: 2, formality: 4, material: "가죽" },
  { words: ["로퍼"], name: "로퍼", category: "shoes", sub: "loafers", warmth: 2, formality: 4, material: "가죽" },
  { words: ["부츠", "워커"], name: "부츠", category: "shoes", sub: "boots", warmth: 4, formality: 3, material: "가죽" },
  { words: ["샌들", "슬리퍼"], name: "샌들", category: "shoes", sub: "sandals", warmth: 1, formality: 1 },
  { words: ["스니커즈", "운동화", "신발"], name: "스니커즈", category: "shoes", sub: "sneakers", warmth: 2, formality: 2 },
];

const hexRgb = (hex: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
const SWATCH = COLOR_KEYS.map((k) => [k, hexRgb(COLORS[k].hex)] as const);

/** 가장 가까운 옷장 색 (RGB 거리, 사람 눈에 맞게 초록을 무겁게) */
export function nearestColor([r, g, b]: [number, number, number]): ColorKey {
  let best: ColorKey = "grey";
  let d = Infinity;
  for (const [k, [R, G, B]] of SWATCH) {
    const dr = r - R, dg = g - G, db = b - B;
    const x = 2 * dr * dr + 4 * dg * dg + 3 * db * db;
    if (x < d) {
      d = x;
      best = k;
    }
  }
  return best;
}

export function mockTag(input: { hint?: string; palette?: [number, number, number][]; aspect?: number }): MockTag {
  const hint = (input.hint ?? "").toLowerCase();
  const byWord = KINDS.find((k) => k.words.some((w) => hint.includes(w)));
  // 낱말이 없으면 사진 모양으로: 세로로 길면 바지, 가로로 넓으면 신발, 아니면 상의
  const a = input.aspect ?? 1;
  const kind = byWord ?? KINDS.find((k) => k.sub === (a > 1.35 ? "slacks" : a < 0.75 ? "sneakers" : "knit"))!;
  const colors: ColorKey[] = [];
  for (const rgb of input.palette ?? []) {
    const c = nearestColor(rgb);
    if (!colors.includes(c)) colors.push(c);
    if (colors.length === 2) break;
  }
  if (!colors.length) colors.push("grey");
  return {
    isClothing: true,
    name: kind.name,
    category: kind.category,
    sub: kind.sub,
    colors,
    warmth: kind.warmth,
    formality: kind.formality,
    material: kind.material ?? "",
    tags: kind.tags ?? [],
  };
}

export interface MockPick {
  index: number;
  title: string;
  why: string;
}

const pieces = (c: string) => c.split(" + ").map((s) => s.trim()).filter(Boolean);
const colorOf = (p: string) => p.split(" ")[0]!.split("/")[0]!;
const nameOf = (p: string) => p.split(" ").slice(1).join(" ");
const lastWord = (s: string) => s.split(" ").pop() ?? s;

/** 후보(점수순) 중 앞쪽을 먼저, 겹치는 옷이 가장 적은 것을 차례로 3개 */
export function mockStylist(input: { candidates: string[]; tpoLabel: string; weatherText?: string }): MockPick[] {
  const sets = input.candidates.map((c) => new Set(pieces(c)));
  const chosen: number[] = [];
  while (chosen.length < Math.min(3, sets.length)) {
    let best = -1;
    let bestScore = Infinity;
    sets.forEach((s, i) => {
      if (chosen.includes(i)) return;
      const overlap = chosen.reduce((n, j) => n + [...s].filter((p) => sets[j]!.has(p)).length, 0);
      const score = overlap * 10 + i; // 겹침이 적고 점수가 높은(앞쪽) 후보
      if (score < bestScore) {
        bestScore = score;
        best = i;
      }
    });
    chosen.push(best);
  }
  const temp = /기준 기온 (-?\d+)/.exec(input.weatherText ?? "")?.[1];
  const tpo = input.tpoLabel.split("·")[0]!;
  const moods = ["단정한", "편안한", "깔끔한"];
  const usedLead = new Set<string>();
  return chosen.map((i, n) => {
    const ps = pieces(input.candidates[i]!);
    // 앞선 코디와 같은 겉옷이면 그 안의 옷을 앞세워 이름이 겹치지 않게
    const li = usedLead.has(ps[0]!) && ps.length > 1 ? 1 : 0;
    const lead = ps[li]!;
    usedLead.add(lead);
    const second = ps[li + 1] ?? ps[0]!;
    const title = `${moods[n]} ${colorOf(lead)} ${lastWord(nameOf(lead))} ${tpo}룩`;
    const sameTone = colorOf(lead) === colorOf(second);
    const why =
      (temp ? `기준 ${temp}°라 ` : "") +
      `${colorOf(lead)} ${lastWord(nameOf(lead))}에 ${colorOf(second)} ${lastWord(nameOf(second))}${sameTone ? `${euRo(nameOf(second))} 톤을 맞췄어요` : `${eulReul(nameOf(second))} 받쳐 색이 부딪히지 않아요`}.`;
    return { index: i, title, why };
  });
}

/** 서울 평년(1991~2020) 월별 최저·최고 기온, 비 올 확률(대략), 습도, 자외선 */
const SEOUL_NORMAL: [number, number, number, number, number][] = [
  [-5.5, 1.6, 15, 55, 2],
  [-3.2, 4.6, 20, 55, 3],
  [1.9, 10.6, 25, 55, 5],
  [7.8, 17.6, 30, 55, 6],
  [13.3, 23.2, 35, 60, 8],
  [18.4, 27.0, 45, 70, 8],
  [22.3, 28.8, 65, 80, 8],
  [22.9, 29.6, 55, 75, 8],
  [17.7, 25.9, 35, 70, 6],
  [10.6, 20.0, 20, 60, 4],
  [3.6, 11.4, 25, 60, 2],
  [-2.9, 3.8, 20, 60, 2],
];

/** 날짜로 정해지는 0~1 값 (같은 날은 늘 같은 예시 날씨) */
function noise(date: string, salt: number): number {
  let h = 2166136261 ^ salt;
  for (const ch of date) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return ((h >>> 0) % 1000) / 1000;
}

export interface SampleDay {
  date: string;
  weather: { tMin: number; tMax: number; rainProb: number; wind: number; uvIndex: number; humidity: number; pm10: number };
  code: number;
}

/** 날씨 API를 못 쓸 때 보여 줄 예시 예보: 서울 평년값에 날짜별로 정해진 흔들림 */
export function sampleForecast(today: string, days = 7): SampleDay[] {
  const out: SampleDay[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(today + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() + i);
    const date = d.toISOString().slice(0, 10);
    const [mn, mx, rain, hum, uv] = SEOUL_NORMAL[d.getUTCMonth()]!;
    const shift = Math.round((noise(date, 1) - 0.5) * 8); // ±4°
    const rainy = noise(date, 2) * 100 < rain;
    const tMin = Math.round(mn + shift);
    const tMax = Math.max(tMin + 3, Math.round(mx + shift - (rainy ? 2 : 0)));
    const rainProb = rainy ? 60 + Math.round(noise(date, 3) * 30) : Math.round(noise(date, 3) * 20);
    const snow = rainy && tMax <= 2;
    out.push({
      date,
      weather: {
        tMin,
        tMax,
        rainProb,
        wind: Math.round((1.5 + noise(date, 4) * 5) * 10) / 10,
        uvIndex: rainy ? Math.max(1, uv - 3) : uv,
        humidity: Math.min(95, hum + (rainy ? 15 : 0)),
        pm10: Math.round(20 + noise(date, 5) * 70),
      },
      code: snow ? 71 : rainy ? 61 : noise(date, 6) < 0.4 ? 0 : noise(date, 6) < 0.8 ? 2 : 3,
    });
  }
  return out;
}
