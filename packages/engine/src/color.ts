import type { ColorKey } from "./types";

export type ColorGroup = "neutral" | "base" | "accent";

export const COLORS: Record<ColorKey, { label: string; hex: string; group: ColorGroup }> = {
  black: { label: "블랙", hex: "#1c1c1e", group: "neutral" },
  white: { label: "화이트", hex: "#f7f7f5", group: "neutral" },
  ivory: { label: "아이보리", hex: "#efe9dc", group: "neutral" },
  grey: { label: "그레이", hex: "#9b9ca1", group: "neutral" },
  charcoal: { label: "차콜", hex: "#45474c", group: "neutral" },
  navy: { label: "네이비", hex: "#1f2a44", group: "base" },
  beige: { label: "베이지", hex: "#d8c7a6", group: "base" },
  camel: { label: "캐멀", hex: "#b98a5a", group: "base" },
  brown: { label: "브라운", hex: "#6b4a33", group: "base" },
  khaki: { label: "카키", hex: "#8a8455", group: "base" },
  olive: { label: "올리브", hex: "#5d6240", group: "base" },
  denim: { label: "연청", hex: "#8fa9c9", group: "base" },
  indigo: { label: "진청", hex: "#2f3e5c", group: "base" },
  skyblue: { label: "스카이블루", hex: "#a9c8e8", group: "accent" },
  blue: { label: "블루", hex: "#2f5bd3", group: "accent" },
  green: { label: "그린", hex: "#2f7d4f", group: "accent" },
  burgundy: { label: "버건디", hex: "#6e1f2e", group: "accent" },
  red: { label: "레드", hex: "#c8312f", group: "accent" },
  yellow: { label: "옐로우", hex: "#e8c547", group: "accent" },
  pink: { label: "핑크", hex: "#e7a6b6", group: "accent" },
  purple: { label: "퍼플", hex: "#6d4b9c", group: "accent" },
  orange: { label: "오렌지", hex: "#e07a2e", group: "accent" },
};

export const COLOR_KEYS = Object.keys(COLORS) as ColorKey[];

export function isColorKey(v: string): v is ColorKey {
  return v in COLORS;
}

/** 같은 계열로 보는 색. 상하의가 같은 계열이면 단조로워 보인다. */
const FAMILY: Partial<Record<ColorKey, string>> = {
  black: "dark",
  charcoal: "dark",
  navy: "navy",
  indigo: "navy",
  white: "light",
  ivory: "light",
  beige: "sand",
  camel: "sand",
  khaki: "green",
  olive: "green",
  green: "green",
  denim: "lightblue",
  skyblue: "lightblue",
};

export function family(c: ColorKey): string {
  return FAMILY[c] ?? c;
}

export interface ColorVerdict {
  score: number;
  note?: string;
}

/**
 * 주색 목록(아이템마다 첫 색)으로 색 조합 점수를 낸다. 0~1.
 * 원칙: 포인트 색은 하나까지, 상하의는 대비가 있게, 전신 같은 계열은 블랙만 허용.
 */
export function colorHarmony(main: ColorKey[], top: ColorKey, bottom: ColorKey): ColorVerdict {
  const accents = new Set(main.filter((c) => COLORS[c].group === "accent"));
  let score = 1;
  let note: string | undefined;

  if (accents.size === 0) {
    const bases = new Set(main.filter((c) => COLORS[c].group === "base"));
    if (bases.size === 0) {
      score = 0.85;
      note = "무채색으로 정리한 조합";
    } else {
      note = `무채색 바탕 + 톤 포인트(${[...bases].map((c) => COLORS[c].label).join("·")})`;
    }
  } else if (accents.size === 1) {
    const [a] = [...accents];
    note = `포인트 색은 ${COLORS[a!].label} 하나만`;
  } else {
    score = 0.45;
    note = "포인트 색이 두 개 이상이라 산만할 수 있음";
  }

  if (family(top) === family(bottom)) {
    if (family(top) === "dark") {
      score -= 0.05;
      note = "올블랙 계열, 소재 차이로 단조로움을 덜기";
    } else if (top === "indigo" && bottom === "indigo") {
      score -= 0.35;
      note = "청청 조합은 톤 차이가 없으면 어색함";
    } else {
      score -= 0.25;
    }
  }
  return { score: Math.max(0, Math.min(1, score)), note };
}
