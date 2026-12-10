import type { CreamKind } from "./creams";
import type { Active, SkinProduct, SkinType, Step } from "./groom";

/**
 * 그루밍 제품. shop이 없는 건 지어낸 예시(화면에 "예시"로 표시), shop이 있는 건 실제 상품.
 */
export type HairKind = "wax" | "pomade" | "curl" | "spray" | "powder";

export const HAIR_KIND_LABEL: Record<HairKind, string> = {
  wax: "매트 왁스",
  pomade: "포마드",
  curl: "컬 에센스",
  spray: "하드 스프레이",
  powder: "볼륨 파우더",
};

/** 향수 향 계열 */
export type ScentFamily = "citrus" | "aquatic" | "green" | "woody" | "musk" | "spicy";

export type BeautyShape = "tube" | "bottle" | "pump" | "jar" | "tin";

export interface BeautyProduct {
  id: string;
  brand: string;
  name: string;
  price: number;
  salePrice?: number;
  /** 스킨케어 단계 (헤어 제품이면 없음) */
  step?: Step;
  hair?: HairKind;
  /** 향수면 향 계열 */
  scent?: ScentFamily;
  /** 크림이면 종류 */
  cream?: CreamKind;
  actives: Active[];
  am: boolean;
  pm: boolean;
  /** 특히 잘 맞는 피부 */
  skins: SkinType[];
  rating: number;
  reviews: number;
  detail: string;
  shape: BeautyShape;
  /** 용기 색 */
  tint: string;
  /** 실제 판매처 (없으면 지어낸 예시) */
  shop?: "oliveyoung";
}

const ALL: SkinType[] = ["dry", "oily", "combination", "sensitive", "normal"];

type Spec = Omit<BeautyProduct, "id" | "rating" | "reviews" | "salePrice">;

const SPECS: Spec[] = [
  // 클렌저
  { brand: "클린베이스", name: "약산성 젤 클렌저", price: 16000, step: "cleanser", actives: [], am: true, pm: true, skins: ["combination", "normal", "oily"], detail: "pH 5.5 · 150ml · 자극 테스트 완료", shape: "tube", tint: "#cfe3e8" },
  { brand: "포맨즈", name: "딥 클렌징 폼", price: 12000, step: "cleanser", actives: ["bha"], am: false, pm: true, skins: ["oily"], detail: "BHA 0.5% · 피지 많은 날 저녁용 · 150ml", shape: "tube", tint: "#1f2a37" },
  { brand: "수더랩", name: "마일드 크림 클렌저", price: 19000, step: "cleanser", actives: [], am: true, pm: true, skins: ["dry", "sensitive"], detail: "무향 · 세라마이드 · 당김 적음 · 120ml", shape: "tube", tint: "#f2ede4" },
  // 토너
  { brand: "데일리스킨", name: "히알루론 보습 토너", price: 18000, step: "toner", actives: [], am: true, pm: true, skins: ["dry", "normal"], detail: "저분자 히알루론산 · 200ml", shape: "bottle", tint: "#d7e6f5" },
  { brand: "수더랩", name: "시카 진정 토너", price: 21000, step: "toner", actives: [], am: true, pm: true, skins: ["sensitive", "combination"], detail: "병풀 추출물 · 무향 · 200ml", shape: "bottle", tint: "#dbe8d4" },
  { brand: "포맨즈", name: "올인원 토너 로션", price: 24000, step: "toner", actives: [], am: true, pm: true, skins: ["oily", "normal", "combination"], detail: "토너+로션 한 번에 · 바쁜 아침용 · 200ml", shape: "pump", tint: "#2b3440" },
  // 세럼
  { brand: "오프닝", name: "나이아신아마이드 10 세럼", price: 22000, step: "serum", actives: ["niacinamide"], am: true, pm: true, skins: ["oily", "combination"], detail: "나이아신아마이드 10% · 모공·피지 · 30ml", shape: "bottle", tint: "#f4f1ea" },
  { brand: "데일리스킨", name: "히알루론 B5 세럼", price: 20000, step: "serum", actives: [], am: true, pm: true, skins: ["dry", "normal", "sensitive"], detail: "판테놀 · 수분 · 30ml", shape: "bottle", tint: "#cfe0f2" },
  { brand: "그루밍웍스", name: "비타민C 15 앰플", price: 29000, step: "serum", actives: ["vitc"], am: true, pm: false, skins: ["normal", "combination", "oily"], detail: "순수 비타민C 15% · 아침용 · 20ml", shape: "bottle", tint: "#f2c46b" },
  // 트리트먼트
  { brand: "오프닝", name: "BHA 2% 각질 토너", price: 23000, step: "treatment", actives: ["bha"], am: false, pm: true, skins: ["oily", "combination"], detail: "주 2~3회 저녁 · 블랙헤드 · 118ml", shape: "bottle", tint: "#e9eef0" },
  { brand: "그루밍웍스", name: "레티놀 0.1 나이트 크림", price: 32000, cream: "night", step: "treatment", actives: ["retinol"], am: false, pm: true, skins: ["normal", "dry", "combination"], detail: "입문용 저농도 · 주 2회부터 · 30ml", shape: "jar", tint: "#e7dcf0" },
  { brand: "베러맨", name: "AHA 필링 패드", price: 19000, step: "treatment", actives: ["aha"], am: false, pm: true, skins: ["normal", "dry"], detail: "글리콜산 · 주 1~2회 · 60매", shape: "jar", tint: "#f6e2d2" },
  // 보습
  { brand: "데일리스킨", name: "수분 젤 크림", price: 21000, cream: "gel", step: "moisturizer", actives: [], am: true, pm: true, skins: ["oily", "combination"], detail: "끈적임 없음 · 여름 · 50ml", shape: "jar", tint: "#cde7ef" },
  { brand: "수더랩", name: "세라마이드 장벽 크림", price: 26000, cream: "barrier", step: "moisturizer", actives: [], am: true, pm: true, skins: ["dry", "sensitive"], detail: "세라마이드 3종 · 무향 · 80ml", shape: "jar", tint: "#f4efe6" },
  { brand: "포맨즈", name: "데일리 모이스처 로션", price: 18000, step: "moisturizer", actives: [], am: true, pm: true, skins: ["normal", "combination"], detail: "가벼운 로션 · 150ml", shape: "pump", tint: "#3a4654" },
  { brand: "베러맨", name: "나이아신 수분 크림", price: 23000, cream: "hydra", step: "moisturizer", actives: ["niacinamide"], am: true, pm: true, skins: ["oily", "normal"], detail: "나이아신아마이드 4% · 50ml", shape: "tube", tint: "#e4e9ee" },
  { brand: "포맨즈", name: "올데이 수분 크림", price: 19000, cream: "hydra", step: "moisturizer", actives: [], am: true, pm: true, skins: ["normal", "combination", "dry"], detail: "히알루론산·글리세린 · 사계절 · 80ml", shape: "jar", tint: "#d6e4f0" },
  { brand: "데일리스킨", name: "판테놀 장벽 밤", price: 24000, cream: "barrier", step: "moisturizer", actives: [], am: false, pm: true, skins: ["dry", "sensitive"], detail: "판테놀 5%·세라마이드 · 꾸덕한 밤 · 겨울 밤 · 50ml", shape: "jar", tint: "#efe6d8" },
  { brand: "수더랩", name: "시카 진정 크림", price: 22000, cream: "calm", step: "moisturizer", actives: [], am: true, pm: true, skins: ["sensitive", "combination", "oily"], detail: "병풀·마데카소사이드 · 면도 후 붉은기 · 50ml", shape: "tube", tint: "#d5e6cf" },
  { brand: "베러맨", name: "펩타이드 나이트 크림", price: 34000, cream: "night", step: "moisturizer", actives: [], am: false, pm: true, skins: ["normal", "dry", "combination"], detail: "펩타이드·아데노신 · 탄력 · 자극 적음 · 50ml", shape: "jar", tint: "#2f2b3a" },
  { brand: "그루밍웍스", name: "카페인 아이 크림", price: 26000, cream: "eye", step: "treatment", actives: [], am: true, pm: true, skins: ALL, detail: "카페인·나이아신아마이드 2% · 붓기·다크서클 · 15ml", shape: "tube", tint: "#c9d3dc" },
  { brand: "클린베이스", name: "내추럴 톤업 크림", price: 18000, cream: "tone", step: "moisturizer", actives: [], am: true, pm: false, skins: ["normal", "combination", "oily"], detail: "남성 피부톤 · 백탁 적음 · 아침 마지막 단계 · 50ml", shape: "tube", tint: "#f1e2d3" },
  { brand: "그루밍웍스", name: "쿠션 쉐이빙 크림", price: 14000, cream: "shave", actives: [], am: true, pm: false, skins: ALL, detail: "거품 촘촘 · 날 미끄럼 · 알로에 · 150ml", shape: "tube", tint: "#e8eef3" },
  { brand: "베러맨", name: "쿨링 애프터쉐이브 밤", price: 17000, cream: "after", actives: [], am: true, pm: false, skins: ["sensitive", "normal", "dry"], detail: "무알코올 · 판테놀·알란토인 · 면도 직후 · 100ml", shape: "pump", tint: "#cfe0ea" },
  { brand: "소프트데이", name: "시어버터 핸드크림", price: 9000, cream: "hand", actives: [], am: true, pm: true, skins: ALL, detail: "시어버터 10% · 겨울 · 은은한 코튼향 · 50ml", shape: "tube", tint: "#f3ece1" },
  { brand: "포맨즈", name: "논스티키 핸드크림", price: 8000, cream: "hand", actives: [], am: true, pm: true, skins: ALL, detail: "바로 흡수 · 키보드·폰 OK · 무향 · 50ml", shape: "tube", tint: "#2c333c" },
  // 선크림
  { brand: "클린베이스", name: "산뜻 선젤 SPF50+", price: 17000, step: "sunscreen", actives: [], am: true, pm: false, skins: ["oily", "combination", "normal"], detail: "백탁 없음 · 끈적임 적음 · 50ml", shape: "tube", tint: "#f7e7a8" },
  { brand: "수더랩", name: "무기자차 마일드 선크림", price: 22000, step: "sunscreen", actives: [], am: true, pm: false, skins: ["sensitive", "dry"], detail: "무기자차 · 무향 · 약간의 톤업 · 50ml", shape: "tube", tint: "#f5f1e8" },
  { brand: "포맨즈", name: "선스틱 SPF50+", price: 15000, step: "sunscreen", actives: [], am: true, pm: false, skins: ALL, detail: "덧바르기 편한 스틱 · 운동할 때 · 19g", shape: "tube", tint: "#20262e" },
  // 헤어
  { brand: "그루밍웍스", name: "매트 클레이 왁스", price: 18000, hair: "wax", actives: [], am: true, pm: false, skins: ALL, detail: "광 없음 · 고정력 강 · 댄디·크롭에 · 80g", shape: "tin", tint: "#2a2f36" },
  { brand: "베러맨", name: "수성 포마드", price: 16000, hair: "pomade", actives: [], am: true, pm: false, skins: ALL, detail: "물로 잘 씻김 · 은은한 광 · 슬릭백에 · 100g", shape: "tin", tint: "#7a4a2b" },
  { brand: "무드랩", name: "컬 리페어 에센스", price: 17000, hair: "curl", actives: [], am: true, pm: false, skins: ALL, detail: "펌 컬 살리기 · 젖은 머리에 · 100ml", shape: "pump", tint: "#d9c6e8" },
  { brand: "그루밍웍스", name: "홀드 스프레이", price: 12000, hair: "spray", actives: [], am: true, pm: false, skins: ALL, detail: "마무리 고정 · 300ml", shape: "bottle", tint: "#9aa4ae" },
  // 향수
  { brand: "노트앤노트", name: "베르가못 오 드 뚜왈렛", price: 39000, scent: "citrus", actives: [], am: true, pm: false, skins: ALL, detail: "베르가못·레몬·베티버 · 가볍게 3~4시간 · 30ml", shape: "bottle", tint: "#f3d98a" },
  { brand: "블루코스트", name: "마린 브리즈 EDT", price: 42000, scent: "aquatic", actives: [], am: true, pm: false, skins: ALL, detail: "바다 소금·민트·시더 · 여름 운동 후 · 50ml", shape: "bottle", tint: "#a9d3e6" },
  { brand: "노트앤노트", name: "피그 리프 EDP", price: 52000, scent: "green", actives: [], am: true, pm: false, skins: ALL, detail: "무화과 잎·풀·화이트 머스크 · 사무실 무난 · 30ml", shape: "bottle", tint: "#b9d3a4" },
  { brand: "우드룸", name: "시더 앤 베티버 EDP", price: 58000, scent: "woody", actives: [], am: true, pm: false, skins: ALL, detail: "시더우드·베티버·앰버 · 가을·겨울 · 50ml", shape: "bottle", tint: "#8a6a4f" },
  { brand: "소프트데이", name: "클린 코튼 머스크", price: 36000, scent: "musk", actives: [], am: true, pm: false, skins: ALL, detail: "깨끗한 비누·머스크 · 가까이에서만 · 30ml", shape: "bottle", tint: "#efeae2" },
  { brand: "우드룸", name: "앰버 페퍼 EDP", price: 61000, scent: "spicy", actives: [], am: true, pm: false, skins: ALL, detail: "핑크페퍼·카다멈·앰버 · 저녁 약속 · 50ml", shape: "bottle", tint: "#7a2f2a" },
  { brand: "무드랩", name: "볼륨 파우더", price: 15000, hair: "powder", actives: [], am: true, pm: false, skins: ALL, detail: "뿌리 볼륨 · 숱 적을 때 · 10g", shape: "jar", tint: "#f0f0f0" },
];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** 지어낸 예시. 실제 상품은 앱 데이터(JSON)에서 loadAppData로 뒤에 붙는다 */
export const BEAUTY: BeautyProduct[] = SPECS.map((s) => {
  const id = `mockb-${hash(s.brand + s.name).toString(36)}`;
  const h = hash(id);
  const off = [0, 0, 10, 15, 20, 30][h % 6]!;
  return {
    ...s,
    id,
    salePrice: off ? Math.round((s.price * (100 - off)) / 100 / 100) * 100 : undefined,
    rating: Math.round((4.4 + ((h >>> 4) % 6) / 10) * 10) / 10,
    reviews: 120 + ((h >>> 9) % 9000),
  };
});


/** 이 단계에 쓸 예시 제품. 내 피부에 맞는 것부터. */
export function beautyFor(step: Step, skin: SkinType): BeautyProduct[] {
  return BEAUTY.filter((p) => p.step === step).sort((a, b) => Number(b.skins.includes(skin)) - Number(a.skins.includes(skin)) || b.reviews - a.reviews);
}

const STYLE_KINDS: Record<string, HairKind[]> = {
  dandy: ["wax", "spray"],
  "part-perm": ["curl", "spray"],
  leaf: ["curl", "wax"],
  ivy: ["wax", "pomade"],
  crop: ["wax", "powder"],
  comma: ["curl", "spray"],
  slick: ["pomade", "spray"],
  shadow: ["curl", "powder"],
};

/** 헤어스타일 손질에 맞는 제품 */
export function hairProductsFor(styleKey: string, thin = false): BeautyProduct[] {
  const kinds = [...(STYLE_KINDS[styleKey] ?? ["wax"])];
  if (thin && !kinds.includes("powder")) kinds.push("powder");
  return kinds.map((k) => BEAUTY.filter((p) => p.hair === k).sort((a, b) => b.reviews - a.reviews)[0]!).filter(Boolean);
}

export function beautyToSkinProduct(p: BeautyProduct, id: string): SkinProduct {
  return { id, name: `${p.brand} ${p.name}`, step: p.step ?? "moisturizer", actives: p.actives, am: p.am, pm: p.pm };
}
