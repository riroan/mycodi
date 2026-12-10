import { COLORS } from "./color";
import type { ColorKey, Item } from "./types";

/**
 * 퍼스널 컬러 (4계절). 진단 도구가 아니라 간단한 자가 체크로 어림한다.
 * 축 두 개: 따뜻함(웜/쿨) × 선명함(선명/부드러움)
 * 웜+선명=봄, 웜+부드러움=가을, 쿨+부드러움=여름, 쿨+선명=겨울
 */
export type Tone = "spring" | "summer" | "autumn" | "winter";

export interface ToneOption {
  label: string;
  warm?: number;
  bright?: number;
}

export const TONE_QUIZ: { id: string; q: string; options: ToneOption[] }[] = [
  {
    id: "vein",
    q: "손목 안쪽 혈관이 어떤 색으로 보여요?",
    options: [{ label: "초록빛", warm: 1 }, { label: "파랑·보랏빛", warm: -1 }, { label: "잘 모르겠어요" }],
  },
  {
    id: "metal",
    q: "시계나 반지, 어느 쪽이 얼굴과 손에 더 잘 붙어요?",
    options: [{ label: "골드", warm: 1 }, { label: "실버", warm: -1 }, { label: "둘 다 비슷해요" }],
  },
  {
    id: "sun",
    q: "햇볕에 오래 있으면?",
    options: [{ label: "금방 까무잡잡해져요", warm: 1 }, { label: "빨갛게 익고 잘 안 타요", warm: -1 }, { label: "둘 다 조금씩" }],
  },
  {
    id: "white",
    q: "흰 티를 입었을 때 얼굴이 더 맑아 보이는 쪽은?",
    options: [{ label: "아이보리·크림색", warm: 1 }, { label: "새하얀 흰색", warm: -1 }, { label: "잘 모르겠어요" }],
  },
  {
    id: "contrast",
    q: "피부와 머리·눈썹 색의 차이는?",
    options: [{ label: "또렷하게 차이 나요", bright: 1 }, { label: "은은하게 비슷한 편이에요", bright: -1 }, { label: "중간이에요" }],
  },
  {
    id: "vivid",
    q: "쨍한 원색 옷과 톤 다운된 옷 중 얼굴이 더 살아 보이는 건?",
    options: [{ label: "쨍한 원색", bright: 1 }, { label: "톤 다운된 색", bright: -1 }, { label: "잘 모르겠어요" }],
  },
];

export const TONE_INFO: Record<Tone, { label: string; desc: string; best: ColorKey[]; avoid: ColorKey[]; tip: string }> = {
  spring: {
    label: "봄 웜",
    desc: "밝고 따뜻한 색이 얼굴을 환하게 해요.",
    best: ["ivory", "beige", "camel", "orange", "yellow", "green", "denim"],
    avoid: ["black", "charcoal", "burgundy", "purple"],
    tip: "블랙 대신 네이비·카멜로, 흰색은 아이보리로 바꾸면 얼굴이 밝아 보여요.",
  },
  summer: {
    label: "여름 쿨",
    desc: "밝고 차분한 쿨톤이 맑아 보이게 해요.",
    best: ["white", "grey", "skyblue", "navy", "pink", "denim", "purple"],
    avoid: ["orange", "camel", "brown", "khaki", "olive", "yellow"],
    tip: "브라운·카키는 얼굴에서 먼 하의로, 상의는 그레이·스카이블루·네이비가 좋아요.",
  },
  autumn: {
    label: "가을 웜",
    desc: "깊고 차분한 흙빛 색이 잘 어울려요.",
    best: ["camel", "brown", "khaki", "olive", "beige", "burgundy", "ivory", "orange"],
    avoid: ["white", "skyblue", "pink", "blue", "black"],
    tip: "새하얀 흰색·블랙 상의 대신 아이보리·브라운, 니트는 카멜·올리브가 잘 받아요.",
  },
  winter: {
    label: "겨울 쿨",
    desc: "선명하고 대비가 강한 색이 또렷해 보여요.",
    best: ["black", "white", "navy", "charcoal", "blue", "burgundy", "red", "purple"],
    avoid: ["beige", "camel", "khaki", "olive", "orange", "yellow"],
    tip: "흑백 대비가 가장 잘 어울려요. 베이지·카키 상의는 피하고 하의로 쓰세요.",
  },
};

/** 답(문항마다 고른 보기 번호)으로 계절 톤 */
export function toneFrom(answers: number[]): { tone: Tone; warm: number; bright: number } {
  let warm = 0;
  let bright = 0;
  TONE_QUIZ.forEach((q, i) => {
    const o = q.options[answers[i] ?? -1];
    warm += o?.warm ?? 0;
    bright += o?.bright ?? 0;
  });
  // 동점이면 흰 티 문항(가장 직접적인 단서)으로, 그래도 같으면 쿨
  const w = warm !== 0 ? warm > 0 : (TONE_QUIZ[3]!.options[answers[3] ?? -1]?.warm ?? -1) > 0;
  const b = bright >= 0;
  const tone: Tone = w ? (b ? "spring" : "autumn") : b ? "winter" : "summer";
  return { tone, warm, bright };
}

/** 이 색이 내 톤에: 1 잘 맞음, -1 피하면 좋음, 0 무난 */
export function toneFit(color: ColorKey, tone: Tone): 1 | 0 | -1 {
  const t = TONE_INFO[tone];
  return t.best.includes(color) ? 1 : t.avoid.includes(color) ? -1 : 0;
}

/** 얼굴 가까이 오는 옷(상의·아우터)의 주색으로 코디 점수 보정 */
export function toneBonus(near: (Item | undefined)[], tone?: Tone): number {
  if (!tone) return 0;
  let b = 0;
  for (const i of near) {
    if (!i?.colors[0]) continue;
    const f = toneFit(i.colors[0], tone);
    b += f > 0 ? 0.03 : f < 0 ? -0.04 : 0;
  }
  return Math.round(b * 1000) / 1000;
}

/** 옷장 상의·아우터 중 톤에 잘 맞는/피할 옷 */
export function closetTone(closet: Item[], tone: Tone): { good: Item[]; avoid: Item[] } {
  const near = closet.filter((i) => (i.category === "top" || i.category === "outer") && !i.stored && i.colors[0]);
  return {
    good: near.filter((i) => toneFit(i.colors[0]!, tone) > 0),
    avoid: near.filter((i) => toneFit(i.colors[0]!, tone) < 0),
  };
}

export const toneColorLabel = (c: ColorKey) => COLORS[c].label;

/**
 * 피부 평균색(RGB)으로 톤을 어림 (예시 분석). 노란 기가 많으면 웜, 붉은·분홍 기가 많으면 쿨,
 * 밝기로 선명(봄·겨울)·부드러움(가을·여름)을 가른다. 조명에 크게 흔들리니 참고용.
 */
export function toneFromSkin([r, g, b]: [number, number, number]): { tone: Tone; warm: number; bright: number; why: string } {
  const max = Math.max(r, g, b, 1);
  const yellow = (g - b) / max; // 보통 0.1~0.3
  const pink = (r - g) / max; // 보통 0.1~0.3
  const warm = Math.round((yellow - pink * 0.6 - 0.02) * 100) / 100;
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  const bright = Math.round((lum - 0.6) * 100) / 100;
  const w = warm > 0;
  const br = bright >= 0;
  const tone: Tone = w ? (br ? "spring" : "autumn") : br ? "winter" : "summer";
  const why = `${w ? "노란 기" : "붉은·분홍 기"}가 도는 ${br ? "밝은" : "차분한"} 피부색이에요`;
  return { tone, warm, bright, why };
}
