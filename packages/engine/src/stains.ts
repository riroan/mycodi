import type { Item } from "./types";

/** 얼룩 응급처치: 얼룩 종류 × 소재 → 바로 할 일 */

export type StainKind = "coffee" | "wine" | "oil" | "sauce" | "ink" | "blood" | "sweat" | "makeup" | "mud" | "gum";
export type Fabric = "cotton" | "wool" | "denim" | "silk" | "leather";

export const FABRIC_LABEL: Record<Fabric, string> = {
  cotton: "면·폴리",
  wool: "니트·울",
  denim: "데님",
  silk: "실크·레이온",
  leather: "가죽·스웨이드",
};
export const FABRICS = Object.keys(FABRIC_LABEL) as Fabric[];

interface StainInfo {
  label: string;
  /** 처음 몇 분 안에 할 일 */
  now: string[];
  /** 집에 와서 */
  home: string[];
  water: "cold" | "warm";
  avoid: string[];
}

export const STAINS: Record<StainKind, StainInfo> = {
  coffee: {
    label: "커피·차",
    now: ["휴지로 눌러서 빨아들이기 (문지르지 말기)", "안쪽에서 찬물을 흘려 바깥으로 밀어내기"],
    home: ["주방세제 한 방울을 묻혀 손끝으로 톡톡", "찬물에 헹군 뒤 평소대로 세탁"],
    water: "cold",
    avoid: ["뜨거운 물 (단백질·탄닌이 굳어요)", "우유 든 커피에 바로 표백제"],
  },
  wine: {
    label: "와인·주스",
    now: ["휴지로 꾹 눌러 최대한 빨아들이기", "소금이나 탄산수를 뿌려 색 빼기"],
    home: ["산소계 표백제를 미지근한 물에 풀어 30분 담그기", "헹군 뒤 세탁, 완전히 빠지기 전엔 건조기 금지"],
    water: "cold",
    avoid: ["문지르기 (번져요)", "다 안 빠졌는데 건조기"],
  },
  oil: {
    label: "기름·음식",
    now: ["휴지로 기름을 눌러 떠내기", "베이비파우더·전분을 뿌려 기름 빨아들이기 (10분)"],
    home: ["가루를 털고 주방세제를 직접 발라 5분 두기", "미지근한 물로 세탁"],
    water: "warm",
    avoid: ["찬물만으로 헹구기 (기름은 안 풀려요)", "물티슈로 문지르기 (번져요)"],
  },
  sauce: {
    label: "케첩·소스",
    now: ["숟가락·카드로 덩어리를 걷어내기", "뒤쪽에서 찬물로 헹구기"],
    home: ["주방세제로 톡톡, 남은 붉은기는 산소계 표백제", "세탁 후 햇볕에 말리면 색이 더 빠져요"],
    water: "cold",
    avoid: ["뜨거운 물", "바로 문지르기"],
  },
  ink: {
    label: "볼펜",
    now: ["밑에 휴지를 깔고 손소독제(알코올)를 묻혀 톡톡", "번지면 휴지를 계속 바꿔 가며"],
    home: ["알코올로 색을 뺀 뒤 주방세제로 세탁"],
    water: "cold",
    avoid: ["바로 물에 담그기 (퍼져요)", "아세톤 (합성섬유가 녹아요)"],
  },
  blood: {
    label: "피",
    now: ["바로 찬물로 헹구기", "남으면 침이나 과산화수소(흰 옷만)를 살짝"],
    home: ["찬물+세제에 30분 담근 뒤 세탁"],
    water: "cold",
    avoid: ["따뜻한 물 (단백질이 익어 굳어요)", "건조기"],
  },
  sweat: {
    label: "누런 땀자국",
    now: ["입은 날 바로 찬물로 겨드랑이 헹구기"],
    home: ["베이킹소다+물을 반죽해 30분 두기", "산소계 표백제를 미지근한 물에 풀어 1시간 담그기"],
    water: "warm",
    avoid: ["염소계 표백제 (더 누레져요)", "데오드란트 마르기 전에 입기"],
  },
  makeup: {
    label: "선크림·BB",
    now: ["물티슈 말고 마른 휴지로 떠내기", "클렌징오일·폼을 살짝 묻혀 톡톡"],
    home: ["주방세제로 기름기를 빼고 미지근한 물로 세탁"],
    water: "warm",
    avoid: ["물로만 문지르기 (번져요)"],
  },
  mud: {
    label: "흙·잔디",
    now: ["젖은 흙은 건드리지 말고 그대로 말리기"],
    home: ["다 마르면 솔로 털어내기", "남은 자국은 세제를 발라 10분 뒤 세탁"],
    water: "warm",
    avoid: ["젖었을 때 문지르기 (섬유 속으로 들어가요)"],
  },
  gum: {
    label: "껌",
    now: ["얼음을 대서 딱딱하게 굳히기"],
    home: ["굳으면 카드로 긁어내기", "남은 끈적임은 식용유로 녹인 뒤 주방세제로 세탁"],
    water: "cold",
    avoid: ["녹은 상태로 떼기", "드라이어로 데우기"],
  },
};
export const STAIN_KINDS = Object.keys(STAINS) as StainKind[];

const FABRIC_NOTE: Record<Fabric, string> = {
  cotton: "",
  wool: "니트·울은 비비면 줄고 보풀이 나요. 미지근한 물까지만, 울 세제로 손끝으로 톡톡.",
  denim: "데님은 이염이 잘 돼요. 흰 천을 대지 말고, 표백제는 쓰지 마세요.",
  silk: "실크·레이온은 물 얼룩이 남아요. 마른 휴지로 떠내기까지만 하고 세탁소로.",
  leather: "가죽·스웨이드는 물이 닿으면 얼룩이 커져요. 마른 휴지로 떠내기까지만 하고 세탁소로.",
};

export interface StainGuide {
  stain: StainKind;
  fabric: Fabric;
  label: string;
  now: string[];
  home: string[];
  avoid: string[];
  water: string;
  note: string;
  /** 집에서 하지 말고 세탁소 */
  pro: boolean;
}

export function stainGuide(stain: StainKind, fabric: Fabric): StainGuide {
  const s = STAINS[stain];
  const pro = fabric === "silk" || fabric === "leather";
  const water = s.water === "cold" ? "찬물" : fabric === "wool" ? "미지근한 물까지만" : "미지근한 물";
  let now = s.now;
  let home = s.home;
  let avoid = s.avoid;
  if (pro) {
    now = [s.now[0]!.includes("휴지") ? s.now[0]! : "마른 휴지로 눌러 떠내기 (문지르지 말기)"];
    home = ["24시간 안에 세탁소에 맡기고 무슨 얼룩인지 꼭 말하기"];
    avoid = ["물·세제·알코올 직접 대기", ...s.avoid.filter((a) => !a.includes("물"))];
  } else if (fabric === "wool") {
    home = home.map((h) => h.replace("미지근한 물로 세탁", "울 코스 찬물 세탁").replace("평소대로 세탁", "울 코스로 세탁"));
    avoid = [...avoid, "건조기·비틀어 짜기"];
  } else if (fabric === "denim") {
    avoid = [...avoid, "염소계 표백제"].filter((a, i, all) => all.indexOf(a) === i);
  }
  return { stain, fabric, label: s.label, now, home, avoid, water, note: FABRIC_NOTE[fabric], pro };
}

/** 옷 정보로 소재를 짐작 */
export function fabricOf(item: Pick<Item, "sub" | "material" | "colors">): Fabric {
  const m = (item.material ?? "").toLowerCase();
  if (/가죽|레더|leather|스웨이드|suede/.test(m) || /leather|suede/.test(item.sub)) return "leather";
  if (/실크|silk|레이온|rayon|비스코스/.test(m)) return "silk";
  if (/울|wool|캐시미어|cashmere|모헤어|앙고라/.test(m) || /knit|cardigan/.test(item.sub)) return "wool";
  if (/데님|denim/.test(m) || /jeans|denim/.test(item.sub) || item.colors[0] === "denim") return "denim";
  return "cotton";
}
