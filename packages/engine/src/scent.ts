import { BEAUTY, type BeautyProduct, type ScentFamily } from "./beauty";
import type { Tpo } from "./types";

export const SCENT_LABEL: Record<ScentFamily, string> = {
  citrus: "시트러스",
  aquatic: "아쿠아",
  green: "그린",
  woody: "우디",
  musk: "머스크",
  spicy: "스파이시",
};

export interface ScentAdvice {
  families: ScentFamily[];
  /** 뿌리는 횟수 (0이면 생략 권장) */
  sprays: number;
  where: string;
  note: string;
}

/**
 * 기준 기온과 자리로 오늘 어울리는 향 계열.
 * 더우면 향이 빨리 퍼지니 가볍고 적게, 추우면 무겁고 조금 더.
 */
export function scentFor(temp: number, tpo: Tpo, humidity?: number): ScentAdvice {
  if (tpo === "workout") return { families: [], sprays: 0, where: "", note: "운동하는 날은 땀과 섞이니 향수는 쉬고 데오드란트만" };
  const hot = temp >= 23;
  const cold = temp < 10;
  let families: ScentFamily[] = hot ? ["citrus", "aquatic"] : cold ? ["woody", "spicy"] : ["green", "woody"];
  if (tpo === "date") families = hot ? ["citrus", "musk"] : cold ? ["spicy", "musk"] : ["musk", "woody"];
  if (tpo === "work" || tpo === "formal") families = hot ? ["citrus", "green"] : cold ? ["woody", "musk"] : ["green", "musk"];
  let sprays = hot ? 1 : cold ? 3 : 2;
  if (tpo === "work") sprays = Math.min(sprays, 2);
  if (humidity !== undefined && humidity >= 75) sprays = Math.max(1, sprays - 1);
  const where = sprays <= 1 ? "손목 안쪽 한 번" : sprays === 2 ? "손목과 목 뒤" : "손목·목 뒤·옷 안쪽 가슴";
  const note =
    tpo === "work"
      ? "사무실은 한 팔 거리에서만 느껴질 정도가 좋아요"
      : tpo === "date"
        ? "가까이 있을 자리라 살결 냄새 같은 머스크가 잘 어울려요"
        : tpo === "formal"
          ? "많은 사람이 모이는 자리, 은은하게"
          : hot
            ? "더운 날엔 향이 빨리 퍼져서 가볍게 한 번이면 충분"
            : cold
              ? "추운 날엔 향이 덜 퍼져서 따뜻한 우디 계열이 오래가요"
              : "선선한 날엔 풀·나무 향이 무난해요";
  return { families, sprays, where, note };
}

/** 그 계열 예시 향수 */
export function fragrancesFor(families: ScentFamily[]): BeautyProduct[] {
  return BEAUTY.filter((p) => p.scent && families.includes(p.scent)).sort((a, b) => families.indexOf(a.scent!) - families.indexOf(b.scent!));
}
