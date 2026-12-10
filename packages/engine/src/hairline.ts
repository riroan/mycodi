/** 헤어라인·정수리 자가 체크 (노우드 단계 비교 기록). 진단이 아니라 변화 기록용 */

export type HairlineStage = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export const HAIRLINE_STAGE: Record<HairlineStage, { label: string; desc: string }> = {
  1: { label: "1단계", desc: "앞머리 선이 일자에 가까워요" },
  2: { label: "2단계", desc: "양쪽 이마 끝(M자)이 살짝 올라감. 성인 남성 대부분의 성숙한 헤어라인" },
  3: { label: "3단계", desc: "M자가 뚜렷하게 깊어짐" },
  4: { label: "4단계", desc: "M자가 깊고 정수리도 비어 보이기 시작" },
  5: { label: "5단계", desc: "앞과 정수리 사이 머리가 얇아짐" },
  6: { label: "6단계", desc: "앞과 정수리가 이어짐" },
  7: { label: "7단계", desc: "옆·뒤만 남음" },
};

export interface HairlineCheck {
  /** YYYY-MM-DD */
  date: string;
  stage: HairlineStage;
  /** 정수리 체감 0 괜찮음 1 조금 2 많이 */
  crown: 0 | 1 | 2;
  /** 하루 빠지는 양 체감 0 평소 1 늘었음 2 많이 늘었음 */
  shed: 0 | 1 | 2;
}

const DAY = 86400000;

export interface HairlineReport {
  latest?: HairlineCheck;
  /** 첫 기록 대비 단계 변화 */
  change: number;
  /** 몇 달 사이 */
  months: number;
  level: "ok" | "watch" | "see";
  text: string;
  nextCheck?: string;
}

/** 기록을 보고 지금 어떤지, 다음 체크는 언제인지 */
export function hairlineReport(checks: HairlineCheck[], today: string): HairlineReport {
  const sorted = [...checks].sort((a, b) => a.date.localeCompare(b.date));
  const latest = sorted[sorted.length - 1];
  if (!latest) return { change: 0, months: 0, level: "ok", text: "한 달에 한 번, 같은 조명에서 기록해 두면 변화를 일찍 알 수 있어요." };
  const first = sorted[0]!;
  const change = latest.stage - first.stage;
  const months = Math.round((Date.parse(latest.date) - Date.parse(first.date)) / DAY / 30);
  const nextCheck = new Date(Date.parse(latest.date) + 30 * DAY).toISOString().slice(0, 10);
  let level: HairlineReport["level"] = "ok";
  if (latest.stage >= 4 || (change >= 1 && months <= 12) || latest.shed === 2) level = "see";
  else if (latest.stage === 3 || latest.crown >= 1 || latest.shed === 1) level = "watch";
  const text =
    level === "see"
      ? "변화가 빠르거나 진행된 편이에요. 일찍 시작할수록 지키기 쉬워요. 피부과에서 상담받아 보세요."
      : level === "watch"
        ? "지켜볼 때예요. 두피 관리와 생활 습관을 챙기고, 3개월 단위로 사진을 비교해 보세요."
        : sorted.length > 1
          ? "변화 없이 잘 유지되고 있어요."
          : "첫 기록이에요. 같은 각도·조명으로 매달 남겨 두세요.";
  return { latest, change, months, level, text, nextCheck: nextCheck > today ? nextCheck : today };
}

export const SCALP_TIPS = [
  ["저녁에 감기", "하루 동안 쌓인 피지·먼지를 자기 전에 씻어 내요. 아침엔 물로만 헹궈도 돼요."],
  ["두피부터 말리기", "젖은 채로 자면 두피에 세균이 늘어요. 찬바람으로 뿌리부터."],
  ["손끝으로 마사지", "손톱 말고 손끝으로 2분. 샴푸를 두피에만, 거품은 머리카락으로."],
  ["단백질·철분", "머리카락은 단백질이에요. 급하게 굶는 다이어트는 2~3달 뒤 빠짐으로 와요."],
  ["잠과 스트레스", "잠이 부족한 달 다음엔 휴지기 탈모가 오기 쉬워요."],
] as const;
