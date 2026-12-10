/**
 * 테스트 전용 가짜 상품. 앱에는 들어가지 않는다 (앱은 실제 상품 JSON을 /data에서 읽는다).
 * 예전에 API 대신 쓰던 예시 상품을 그대로 옮겨 테스트 기대값이 흔들리지 않게 한다.
 */
import { COLORS } from "../src/color";
import type { BeautyProduct } from "../src/beauty";
import type { CatalogProduct } from "../src/catalog";
import type { SkinProduct, SkinType } from "../src/groom";
import type { Category, ColorKey, Formality, Item, Warmth } from "../src/types";

const BRANDS = ["어반노트", "모노웍스", "데일리폼", "브릭하우스", "코튼랩", "히든트랙", "노멀유닛", "그레이스케일", "웨더코드", "슬로우가먼트"];

interface Spec {
  /** 같은 종류가 둘 이상일 때 id 구분용 */
  key?: string;
  category: Category;
  sub: string;
  name: string;
  colors: ColorKey[];
  warmth: Warmth;
  formality: Formality;
  price: [number, number];
  details: string[];
  tags?: string[];
}

const SPECS: Spec[] = [
  { category: "outer", sub: "coat", name: "울 블렌드 싱글 코트", colors: ["camel", "charcoal", "black", "navy"], warmth: 4, formality: 4, price: [159000, 289000], details: ["울 60% · 무릎 위 기장 · 세미 오버핏", "울 70% · 노치드 라펠 · 레귤러핏"] },
  { category: "outer", sub: "trench", name: "트렌치 코트", colors: ["beige", "khaki", "black"], warmth: 3, formality: 4, price: [139000, 219000], details: ["코튼 개버딘 · 더블 브레스트 · 벨트 포함"] },
  { category: "outer", sub: "padding", name: "숏 다운 패딩", colors: ["black", "navy", "ivory", "olive"], warmth: 5, formality: 2, price: [149000, 259000], details: ["덕다운 80/20 · 허리 기장 · 스탠드 칼라", "구스다운 90/10 · 후드 탈부착"] },
  { category: "outer", sub: "blouson", name: "MA-1 블루종", colors: ["olive", "black", "navy"], warmth: 3, formality: 2, price: [79000, 139000], details: ["나일론 트윌 · 중면 패딩 · 리브 밑단"] },
  { category: "outer", sub: "blazer", name: "싱글 블레이저", colors: ["navy", "charcoal", "beige"], warmth: 3, formality: 4, price: [119000, 199000], details: ["폴리 레이온 · 투 버튼 · 언컨 구조"] },
  { category: "outer", sub: "jacket", name: "데님 트러커 재킷", colors: ["denim", "indigo", "black"], warmth: 2, formality: 2, price: [69000, 119000], details: ["12oz 데님 · 박시핏 · 원워시"] },
  { category: "outer", sub: "cardigan", name: "울 니트 가디건", colors: ["charcoal", "navy", "beige", "olive"], warmth: 3, formality: 3, price: [59000, 109000], details: ["램스울 혼방 · 5버튼 · 레귤러핏"] },
  { category: "outer", sub: "fleece", name: "보아 플리스 재킷", colors: ["ivory", "black", "beige"], warmth: 4, formality: 2, price: [59000, 99000], details: ["폴리 보아 · 풀집업 · 하이넥"] },

  { category: "top", sub: "tshirt", name: "헤비웨이트 반팔 티셔츠", colors: ["white", "black", "grey", "navy", "ivory"], warmth: 1, formality: 2, price: [19000, 39000], details: ["코튼 100% 260g · 넥 립 1.5cm", "코튼 100% 220g · 세미 오버핏"] },
  { key: "drytee", category: "top", sub: "tshirt", name: "드라이 기능성 티셔츠", colors: ["black", "navy", "grey"], warmth: 1, formality: 1, price: [19000, 35000], details: ["폴리 100% · 땀 빨리 마름 · 레귤러핏"] },
  { category: "top", sub: "shirt", name: "옥스포드 셔츠", colors: ["white", "skyblue", "ivory"], warmth: 2, formality: 3, price: [39000, 69000], details: ["코튼 옥스포드 · 버튼다운 칼라", "코튼 브로드 · 레귤러 칼라"] },
  { category: "top", sub: "polo", name: "피케 폴로 셔츠", colors: ["navy", "white", "black", "green"], warmth: 1, formality: 3, price: [39000, 59000], details: ["코튼 피케 · 2버튼 · 레귤러핏"] },
  { category: "top", sub: "knit", name: "램스울 크루넥 니트", colors: ["grey", "navy", "ivory", "charcoal", "burgundy"], warmth: 3, formality: 3, price: [49000, 89000], details: ["램스울 100% · 크루넥 · 레귤러핏", "울 50% · 케이블 조직"] },
  { category: "top", sub: "sweatshirt", name: "기모 맨투맨", colors: ["ivory", "grey", "navy", "black"], warmth: 3, formality: 2, price: [39000, 69000], details: ["코튼 기모 · 오버핏 · 사이드 립"] },
  { category: "top", sub: "hoodie", name: "스웨트 후드 티셔츠", colors: ["grey", "black", "ivory"], warmth: 3, formality: 1, price: [49000, 79000], details: ["코튼 기모 · 이중 후드 · 캥거루 포켓"] },

  { category: "bottom", sub: "slacks", name: "원턱 와이드 슬랙스", colors: ["black", "grey", "charcoal", "beige"], warmth: 3, formality: 4, price: [39000, 79000], details: ["폴리 레이온 · 원턱 · 세미와이드", "울 혼방 · 투턱 · 테이퍼드"] },
  { category: "bottom", sub: "chino", name: "치노 팬츠", colors: ["beige", "khaki", "navy", "black"], warmth: 2, formality: 3, price: [39000, 69000], details: ["코튼 트윌 · 스트레이트핏"] },
  { category: "bottom", sub: "jeans", name: "스트레이트 데님 팬츠", colors: ["denim", "indigo", "black"], warmth: 3, formality: 2, price: [49000, 99000], details: ["13oz 데님 · 스트레이트 · 원워시", "12oz 데님 · 세미와이드 · 미드워시"] },
  { category: "bottom", sub: "cargo", name: "나일론 카고 팬츠", colors: ["olive", "black", "beige"], warmth: 2, formality: 1, price: [49000, 89000], details: ["나일론 · 밴딩 · 스트링 밑단"] },
  { category: "bottom", sub: "shorts", name: "버뮤다 팬츠", colors: ["navy", "beige", "black"], warmth: 1, formality: 2, price: [29000, 49000], details: ["코튼 린넨 · 무릎 위 5cm"] },
  { category: "bottom", sub: "jogger", name: "트레이닝 조거", colors: ["charcoal", "black", "grey"], warmth: 2, formality: 1, price: [29000, 59000], details: ["폴리 스판 · 기능성 · 지퍼 포켓"], tags: ["sport"] },

  { category: "shoes", sub: "sneakers", name: "레더 스니커즈", colors: ["white", "black"], warmth: 2, formality: 2, price: [59000, 129000], details: ["소가죽 · 컵솔 · 쿠션 인솔"] },
  { category: "shoes", sub: "loafers", name: "페니 로퍼", colors: ["brown", "black"], warmth: 2, formality: 4, price: [89000, 169000], details: ["소가죽 · 고무 아웃솔 · 3cm 굽"] },
  { category: "shoes", sub: "derby", name: "플레인 더비 슈즈", colors: ["black", "brown"], warmth: 2, formality: 4, price: [89000, 179000], details: ["폴리시드 레더 · 4아일렛"] },
  { category: "shoes", sub: "boots", name: "첼시 부츠", colors: ["brown", "black"], warmth: 3, formality: 3, price: [109000, 199000], details: ["스웨이드 · 사이드 고어 · 러그솔"], tags: ["rain-bad"] },
  { category: "shoes", sub: "running", name: "데일리 러닝화", colors: ["grey", "black", "white"], warmth: 2, formality: 1, price: [79000, 149000], details: ["메쉬 갑피 · 경량 쿠셔닝"], tags: ["sport"] },
];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function build(): CatalogProduct[] {
  const out: CatalogProduct[] = [];
  for (const s of SPECS) {
    s.colors.forEach((color, ci) => {
      const id = `mock-${s.key ?? s.sub}-${color}`;
      const h = hash(id);
      const [lo, hi] = s.price;
      const price = Math.round((lo + ((h % 1000) / 1000) * (hi - lo)) / 1000) * 1000;
      const discount = h % 3 === 0 ? [10, 15, 20, 25, 30][h % 5]! : 0;
      out.push({
        id,
        brand: BRANDS[(h >>> 3) % BRANDS.length]!,
        name: `${s.name} ${COLORS[color].label}`,
        price,
        salePrice: discount ? Math.round((price * (100 - discount)) / 100 / 100) * 100 : undefined,
        category: s.category,
        sub: s.sub,
        colors: [color],
        warmth: s.warmth,
        formality: s.formality,
        rating: Math.round((4.3 + ((h >>> 5) % 7) / 10) * 10) / 10,
        reviews: 80 + ((h >>> 7) % 4900),
        detail: s.details[ci % s.details.length]!,
        tags: s.tags,
      });
    });
  }
  return out;
}

export const FIXTURE_CATALOG: CatalogProduct[] = build();

const ALL: SkinType[] = ["dry", "oily", "combination", "sensitive", "normal"];

type BSpec = Omit<BeautyProduct, "id" | "rating" | "reviews" | "salePrice">;

const BSPECS: BSpec[] = [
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

function hashB(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export const FIXTURE_BEAUTY: BeautyProduct[] = BSPECS.map((s) => {
  const id = `mockb-${hashB(s.brand + s.name).toString(36)}`;
  const h = hashB(id);
  const off = [0, 0, 10, 15, 20, 30][h % 6]!;
  return {
    ...s,
    id,
    salePrice: off ? Math.round((s.price * (100 - off)) / 100 / 100) * 100 : undefined,
    rating: Math.round((4.4 + ((h >>> 4) % 6) / 10) * 10) / 10,
    reviews: 120 + ((h >>> 9) % 9000),
  };
});

/** 테스트용 예시 옷장 */
type Seed = Omit<Item, "wornDates" | "createdAt"> & { wornDates?: string[] };

const seed: Seed[] = [
  { id: "s-coat-camel", name: "싱글 코트", category: "outer", sub: "coat", colors: ["camel"], warmth: 4, formality: 4, material: "울" },
  { id: "s-padding", name: "숏패딩", category: "outer", sub: "padding", colors: ["black"], warmth: 5, formality: 2 },
  { id: "s-blouson", name: "MA-1 블루종", category: "outer", sub: "blouson", colors: ["khaki"], warmth: 3, formality: 2 },
  { id: "s-cardigan", name: "니트 가디건", category: "outer", sub: "cardigan", colors: ["charcoal"], warmth: 2, formality: 3 },
  { id: "s-tee-white", name: "무지 반팔 티셔츠", category: "top", sub: "tshirt", colors: ["white"], warmth: 1, formality: 2 },
  { id: "s-oxford", name: "옥스포드 셔츠", category: "top", sub: "shirt", colors: ["skyblue"], warmth: 2, formality: 3 },
  { id: "s-knit-grey", name: "라운드 니트", category: "top", sub: "knit", colors: ["grey"], warmth: 3, formality: 3, material: "울" },
  { id: "s-knit-navy", name: "케이블 니트", category: "top", sub: "knit", colors: ["navy"], warmth: 4, formality: 3 },
  { id: "s-sweat", name: "맨투맨", category: "top", sub: "sweatshirt", colors: ["ivory"], warmth: 3, formality: 2 },
  { id: "s-jeans", name: "스트레이트 데님", category: "bottom", sub: "jeans", colors: ["indigo"], warmth: 2, formality: 2 },
  { id: "s-slacks", name: "와이드 슬랙스", category: "bottom", sub: "slacks", colors: ["black"], warmth: 3, formality: 4 },
  { id: "s-chino", name: "치노 팬츠", category: "bottom", sub: "chino", colors: ["beige"], warmth: 2, formality: 3 },
  { id: "s-sneakers", name: "레더 스니커즈", category: "shoes", sub: "sneakers", colors: ["white"], warmth: 2, formality: 2 },
  { id: "s-derby", name: "더비 슈즈", category: "shoes", sub: "derby", colors: ["black"], warmth: 2, formality: 4 },
  { id: "s-run-top", name: "드라이핏 반팔", category: "top", sub: "tshirt", colors: ["black"], warmth: 1, formality: 1, tags: ["sport"] },
  { id: "s-run-bottom", name: "트레이닝 조거", category: "bottom", sub: "jogger", colors: ["charcoal"], warmth: 2, formality: 1, tags: ["sport"] },
  { id: "s-run-shoes", name: "러닝화", category: "shoes", sub: "running", colors: ["grey"], warmth: 2, formality: 1, tags: ["sport"] },
];

export function sampleCloset(createdAt = "2026-12-01"): Item[] {
  return seed.map((s) => ({ ...s, wornDates: s.wornDates ?? [], createdAt }));
}


export const SAMPLE_SKIN_PRODUCTS: SkinProduct[] = [
  { id: "p-cleanser", name: "약산성 폼 클렌저", step: "cleanser", actives: [], am: true, pm: true },
  { id: "p-bha", name: "BHA 토너", step: "treatment", actives: ["bha"], am: false, pm: true },
  { id: "p-retinol", name: "레티놀 세럼 0.1%", step: "serum", actives: ["retinol"], am: false, pm: true },
  { id: "p-lotion", name: "올인원 로션", step: "moisturizer", actives: ["niacinamide"], am: true, pm: true },
];
