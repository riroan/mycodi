import type { Item } from "./types";

/** 바지 기장: 바지·신발 종류와 키로 어디까지 오게 자를지 */

export type HemBreak = "crop" | "none" | "half" | "full";

export const HEM_INFO: Record<HemBreak, { label: string; where: string; tell: string }> = {
  crop: { label: "크롭", where: "복숭아뼈 위 2~3cm. 양말이나 발목이 살짝 보여요", tell: "복숭아뼈 위 2cm로 잘라 주세요" },
  none: { label: "노 브레이크", where: "밑단이 신발에 닿을락 말락. 주름이 안 생겨요", tell: "신발 신고 밑단이 신발 등에 닿지 않게, 복숭아뼈 바로 아래로요" },
  half: { label: "하프 브레이크", where: "밑단이 신발 등에 살짝 얹혀 주름이 한 번 접혀요", tell: "신발 등에 살짝 얹히게, 주름 한 번 생기는 길이로요" },
  full: { label: "풀 브레이크", where: "밑단이 신발 뒤꿈치 절반을 덮어요. 와이드 바지용", tell: "뒤꿈치 절반 덮는 길이로, 앞은 주름 지게요" },
};

const WIDE = /와이드|wide|세미와이드|벌룬|부츠컷/i;

export interface HemAdvice {
  pick: HemBreak;
  alt?: HemBreak;
  why: string;
  roll?: string;
}

/** 바지(sub·이름)와 신발 sub, 키로 추천 기장 */
export function hemAdvice(bottom: Pick<Item, "sub" | "name">, shoesSub?: string, height?: number): HemAdvice {
  const wide = WIDE.test(bottom.name);
  const short = !!height && height < 172;
  const s = shoesSub ?? "sneakers";
  const dress = s === "loafers" || s === "derby";
  const boots = s === "boots";

  if (bottom.sub === "jogger" || bottom.sub === "shorts") return { pick: "none", why: "밴딩·반바지는 기장 수선보다 핏이 먼저예요. 발목 밴드가 복숭아뼈에 오면 딱 좋아요." };
  if (wide) return { pick: boots ? "full" : "half", alt: "full", why: "와이드는 길이가 넉넉해야 떨어지는 선이 살아요. 짧으면 통이 더 넓어 보여요." };
  if (boots) return { pick: "half", why: "부츠는 목이 있어서 밑단이 얹히는 정도가 자연스러워요." };
  if (bottom.sub === "slacks") {
    if (dress) return { pick: "none", alt: "half", why: `로퍼·구두엔 노 브레이크가 요즘 기본이에요.${short ? " 키가 크지 않다면 주름 없는 쪽이 다리가 더 길어 보여요." : ""}` };
    return { pick: "crop", alt: "none", why: "운동화에 슬랙스는 발목이 살짝 보이게 짧게 입어야 캐주얼하게 어울려요." };
  }
  if (bottom.sub === "jeans") {
    return { pick: short ? "none" : "half", alt: "crop", why: "청바지는 수선 전에 한 번 빨아 보세요. 2~3cm 줄어들 수 있어요.", roll: "길면 자르기 전에 3~4cm 한 번 롤업해 보세요. 셀비지라면 롤업이 정석이에요." };
  }
  if (bottom.sub === "chino" || bottom.sub === "cargo") {
    return { pick: dress ? "none" : "crop", alt: "none", why: "치노는 짧고 깔끔할수록 단정해 보여요.", roll: "얇게 두 번 접어 크롭처럼 입어도 돼요." };
  }
  return { pick: short ? "none" : "half", why: "애매하면 노 브레이크가 가장 무난해요." };
}
