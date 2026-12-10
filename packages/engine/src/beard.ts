import type { FaceShape } from "./groom";
import type { SkinType } from "./groom";

export type BeardGrowth = "sparse" | "normal" | "dense";
export const GROWTH_LABEL: Record<BeardGrowth, string> = { sparse: "듬성듬성", normal: "보통", dense: "진함" };

export interface BeardStyle {
  key: string;
  name: string;
  /** 어울리는 얼굴형 */
  good: FaceShape[];
  /** 수염이 이 정도는 나야 함 */
  minGrowth: BeardGrowth;
  /** 회사 복장 규정이 엄격해도 무난한지 */
  office: boolean;
  /** 며칠마다 다듬기 */
  everyDays: number;
  how: string;
}

export const BEARD_STYLES: BeardStyle[] = [
  { key: "clean", name: "깔끔한 면도", good: ["oval", "round", "long", "square", "heart"], minGrowth: "sparse", office: true, everyDays: 1, how: "매일 아침 세안 후 결 방향으로. 저녁 면도가 피부 자극이 덜해요." },
  { key: "stubble", name: "짧은 스터블 (2~3mm)", good: ["round", "oval", "heart", "square"], minGrowth: "normal", office: true, everyDays: 3, how: "트리머 3mm로 전체를 맞추고, 볼 위쪽 선과 목선(울대 위 손가락 두 마디) 아래만 면도." },
  { key: "chin", name: "턱수염만 (고티)", good: ["round", "heart", "oval"], minGrowth: "normal", office: false, everyDays: 4, how: "볼은 깨끗이 밀고 턱 끝만 5~8mm. 둥근 얼굴은 아래로 길어 보여 갸름해져요." },
  { key: "short-boxed", name: "짧은 박스 수염", good: ["long", "oval", "heart"], minGrowth: "dense", office: false, everyDays: 5, how: "볼·턱 6~10mm로 고르게, 볼 선은 직선으로. 얼굴이 길면 옆선을 살짝 채워 짧아 보이게." },
  { key: "corporate", name: "단정한 풀 수염 (짧게)", good: ["square", "oval", "long"], minGrowth: "dense", office: true, everyDays: 5, how: "전체 6mm 안팎, 볼 선은 자연스럽게 두고 목선만 또렷하게. 각진 턱을 부드럽게 감싸요." },
];

const RANK: Record<BeardGrowth, number> = { sparse: 0, normal: 1, dense: 2 };

export interface BeardRec {
  style: BeardStyle;
  why: string[];
  score: number;
}

/** 얼굴형·수염 양·회사 복장으로 수염 스타일 추천 */
export function recommendBeard(face: FaceShape, growth: BeardGrowth, strictOffice = false): BeardRec[] {
  return BEARD_STYLES.map((s) => {
    const why: string[] = [];
    let score = 0;
    if (RANK[growth] < RANK[s.minGrowth]) return { style: s, why: ["수염이 더 진해야 고르게 보여요"], score: -10 };
    if (s.good.includes(face) && s.key !== "clean") {
      score += 3;
      why.push(`${({ oval: "계란형", round: "둥근", long: "긴", square: "각진", heart: "역삼각형" } as const)[face]} 얼굴에 잘 맞음`);
    }
    if (strictOffice && !s.office) score -= 3;
    else if (strictOffice) why.push("정장 회사에도 무난");
    if (s.key === "clean") {
      score += growth === "sparse" ? 3 : 1;
      if (growth === "sparse") why.push("듬성한 수염은 깨끗하게 미는 게 가장 단정");
      else why.push("가장 단정하고 어디서나 무난");
    }
    if (s.key === "stubble" && growth === "dense") {
      score += 1;
      why.push("빨리 자라는 수염도 사흘에 한 번이면 관리 끝");
    }
    why.push(s.everyDays === 1 ? "매일 면도" : `${s.everyDays}일마다 다듬기`);
    return { style: s, why, score };
  })
    .filter((r) => r.score > -10)
    .sort((a, b) => b.score - a.score);
}

/** 피부 타입에 맞춘 면도 요령 */
export function shaveTips(skin: SkinType): string[] {
  const tips = ["면도 전 미지근한 물로 1분 이상 적셔 수염을 불리기", "날은 5~7번 쓰면 교체 (관리 주기의 '면도날'로 알려 드려요)"];
  if (skin === "sensitive" || skin === "dry") tips.push("결 방향으로만, 같은 곳을 여러 번 긁지 않기", "알코올 없는 진정 로션·젤로 마무리");
  else tips.push("결 방향으로 먼저, 필요하면 옆 방향으로 한 번 더");
  if (skin === "oily" || skin === "combination") tips.push("면도 다음 날 턱 트러블이 잦으면 BHA를 저녁에 쓰는 날을 따로 두기");
  return tips;
}
