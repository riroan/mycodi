import type { HairProfile } from "./groom";
import type { Weather } from "./types";

/** 오늘 머리 지수: 날씨가 아침에 만든 머리를 얼마나 무너뜨릴지 (100 = 하루 종일 그대로) */

export interface HairDay {
  score: number;
  label: string;
  /** 머리를 망치는 주범 */
  culprits: string[];
  /** 아침 스타일링 */
  style: string;
  /** 제품 */
  product: string;
  tips: string[];
}

export function hairDay(w: Weather, hair: Pick<HairProfile, "curl" | "thickness">): HairDay {
  const hum = w.humidity ?? 60;
  const wind = w.wind ?? 3;
  const curly = hair.curl !== "straight";
  const thin = hair.thickness === "thin";
  let score = 100;
  const culprits: string[] = [];
  const tips: string[] = [];

  // 습도: 곱슬은 부스스, 얇은 직모는 볼륨이 꺼진다
  if (hum >= 60) {
    const k = (hum - 60) * (curly ? 1.3 : thin ? 1.0 : 0.7);
    score -= k;
    if (hum >= 70) culprits.push(curly ? `습도 ${hum}% · 부스스` : `습도 ${hum}% · 볼륨 꺼짐`);
  }
  if (hum <= 35) {
    score -= 10;
    culprits.push(`건조 ${hum}% · 정전기`);
    tips.push("나가기 전 손바닥에 핸드크림을 아주 조금 비벼 겉머리만 쓸어 주면 정전기가 덜해요.");
  }
  // 바람
  if (wind >= 5) {
    score -= (wind - 4) * 5;
    culprits.push(`바람 ${wind}m/s`);
    tips.push("앞머리는 뿌리 쪽에 스프레이를 한 번 더. 이마를 덮는 스타일이 덜 흐트러져요.");
  }
  // 비
  if (w.rainProb >= 60) {
    score -= 20;
    culprits.push(`비 ${w.rainProb}%`);
    tips.push("비 오는 날은 힘을 빼고 자연스럽게. 볼륨을 세게 넣을수록 젖으면 더 티가 나요.");
  } else if (w.rainProb >= 30) {
    score -= 6;
  }
  // 더위: 땀과 기름
  if (w.tMax >= 28) {
    score -= (w.tMax - 27) * 3;
    culprits.push(`더위 ${w.tMax}° · 땀`);
    tips.push("오후에 기름지면 손가락으로 뿌리를 털어 말리고, 드라이 샴푸가 있으면 정수리에 살짝.");
  }
  // 모자 쓸 만큼 추우면 눌림
  if (w.tMin <= -3) {
    score -= 8;
    culprits.push("모자 눌림");
    tips.push("모자를 쓸 거면 뿌리 볼륨 대신 결을 정리하는 쪽으로. 벗은 뒤 손으로 털면 살아나요.");
  }
  score = Math.max(5, Math.min(100, Math.round(score)));

  const label = score >= 80 ? "머리 하기 좋은 날" : score >= 60 ? "무난해요" : score >= 40 ? "오후엔 무너질 수 있어요" : "오늘은 머리와의 싸움";
  const humid = hum >= 70 || w.rainProb >= 60;
  const product = humid
    ? curly
      ? "컬 크림이나 에센스로 결을 눌러 주고, 왁스는 최소로"
      : "매트 클레이 + 하드 스프레이로 고정"
    : wind >= 5
      ? "하드 왁스나 포마드 + 스프레이 마무리"
      : thin
        ? "볼륨 파우더나 가벼운 매트 왁스"
        : "평소 쓰는 왁스로 충분해요";
  const style = humid
    ? "드라이할 때 뿌리를 완전히 말리고 찬바람으로 마무리. 덜 마르면 습기를 바로 먹어요."
    : score >= 80
      ? "평소대로. 오늘은 볼륨을 넣어도 오래가요."
      : "드라이로 방향을 잡은 뒤 찬바람으로 한 번 고정하고 나가세요.";
  if (tips.length === 0) tips.push("오늘은 특별히 챙길 것 없어요.");

  return { score, label, culprits, style, product, tips: tips.slice(0, 3) };
}
