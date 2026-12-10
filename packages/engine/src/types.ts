export type Category = "outer" | "top" | "bottom" | "shoes";

export type Season = "spring" | "summer" | "fall" | "winter";

export type Tpo = "work" | "date" | "casual" | "formal" | "workout";

export type ColorKey =
  | "black"
  | "white"
  | "ivory"
  | "grey"
  | "charcoal"
  | "navy"
  | "beige"
  | "camel"
  | "brown"
  | "khaki"
  | "olive"
  | "denim"
  | "indigo"
  | "skyblue"
  | "blue"
  | "green"
  | "burgundy"
  | "red"
  | "yellow"
  | "pink"
  | "purple"
  | "orange";

/** 1 반팔·반바지·린넨 / 2 셔츠·긴팔·면바지·청바지 / 3 니트·맨투맨·재킷 / 4 코트·두꺼운 니트·기모 / 5 패딩·헤비 코트 */
export type Warmth = 1 | 2 | 3 | 4 | 5;

/** 1 트레이닝 / 2 캐주얼 / 3 스마트 캐주얼 / 4 비즈니스 / 5 정장 */
export type Formality = 1 | 2 | 3 | 4 | 5;

export interface Item {
  id: string;
  name: string;
  category: Category;
  /** 세부 종류. 예: tshirt, shirt, knit, sweatshirt, hoodie, jeans, slacks, chino, coat, padding, sneakers, loafers */
  sub: string;
  /** 첫 번째가 주색 */
  colors: ColorKey[];
  warmth: Warmth;
  formality: Formality;
  material?: string;
  /** sport: 운동용, rain-bad: 비 오는 날 피할 것 */
  tags?: string[];
  /** data URL 또는 원격 이미지 */
  image?: string;
  /** YYYY-MM-DD */
  wornDates: string[];
  source?: { url?: string; price?: number; mall?: string };
  createdAt: string;
  /** 계절이 지나 넣어 둔 옷 (추천에서 뺌) */
  stored?: boolean;
  /** 마지막으로 빤 날 (YYYY-MM-DD). 없으면 등록일부터 센다 */
  washedOn?: string;
  /** 빨래 바구니에 있음 (추천에서 뺌) */
  inLaundry?: boolean;
}

export interface Weather {
  /** 오늘 최저/최고 기온 (°C) */
  tMin: number;
  tMax: number;
  /** 강수 확률 0~100 */
  rainProb: number;
  /** 최대 풍속 m/s */
  wind?: number;
  uvIndex?: number;
  /** 평균 습도 % */
  humidity?: number;
  /** 미세먼지 PM10 ㎍/㎥ */
  pm10?: number;
}

export interface Profile {
  height?: number;
  weight?: number;
  /** -2(더위 많이 탐) ~ +2(추위 많이 탐) */
  coldSensitivity: number;
  /** 출근 복장 기준. none: 자유, bizcasual: 비즈니스 캐주얼, suit: 정장 */
  dressCode: "none" | "bizcasual" | "suit";
  mainTpos: Tpo[];
  /** 퍼스널 컬러 자가 체크 결과 */
  tone?: "spring" | "summer" | "autumn" | "winter";
}

export interface OutfitPick {
  outer?: Item;
  top: Item;
  bottom: Item;
  shoes: Item;
  score: number;
  reasons: string[];
}
