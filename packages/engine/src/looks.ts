import { family } from "./color";
import type { Category, ColorKey, Formality, Item, Season, Tpo, Warmth } from "./types";

export type Mood = "minimal" | "casual" | "classic" | "street" | "sporty";

export const MOOD_LABEL: Record<Mood, string> = {
  minimal: "미니멀",
  casual: "캐주얼",
  classic: "클래식",
  street: "스트릿",
  sporty: "스포티",
};

export interface LookPiece {
  category: Category;
  sub: string;
  color: ColorKey;
  name: string;
  warmth: Warmth;
  formality: Formality;
  /** 대신 입어도 되는 종류 */
  altSubs?: string[];
  /** 대신 써도 되는 색 */
  altColors?: ColorKey[];
  /** 무신사 검색어 */
  query: string;
  /** 이 조각의 실제 상품 페이지 (예: 예모마일). 있으면 검색 대신 바로 연다 */
  url?: string;
  /** 그 상품 사진 */
  image?: string;
  /** 그 상품 가격 (원) */
  price?: number;
}

export interface Look {
  id: string;
  title: string;
  mood: Mood;
  tpos: Tpo[];
  /** 어울리는 기준 기온 범위 °C */
  temp: [number, number];
  summary: string;
  /** 입을 때 디테일 팁 */
  tips: string[];
  pieces: LookPiece[];
}

const p = (
  category: Category,
  sub: string,
  color: ColorKey,
  name: string,
  warmth: Warmth,
  formality: Formality,
  query: string,
  alt: { subs?: string[]; colors?: ColorKey[] } = {},
): LookPiece => ({ category, sub, color, name, warmth, formality, query, altSubs: alt.subs, altColors: alt.colors });

/** 남성 기본 룩북. 옷장에 있는 옷으로 따라 입을 수 있는지 매칭해서 보여 준다. */
export const LOOKS: Look[] = [
  {
    id: "camel-commute",
    title: "캐멀 코트 출근룩",
    mood: "classic",
    tpos: ["work", "date"],
    temp: [-2, 9],
    summary: "무채색 니트와 슬랙스 위에 캐멀 코트 하나로 온도를 올리는 겨울 출근 정석.",
    tips: ["코트 길이는 무릎 위 한 뼘이 가장 무난", "니트와 슬랙스는 같은 무채색이면 톤 차이를 두기"],
    pieces: [
      p("outer", "coat", "camel", "싱글 코트", 4, 4, "남성 캐멀 싱글 코트", { colors: ["beige", "brown"] }),
      p("top", "knit", "charcoal", "라운드 니트", 3, 3, "남성 차콜 라운드 니트", { colors: ["grey", "black", "navy"] }),
      p("bottom", "slacks", "black", "와이드 슬랙스", 3, 4, "남성 블랙 와이드 슬랙스", { colors: ["charcoal", "grey"] }),
      p("shoes", "derby", "black", "더비 슈즈", 2, 4, "남성 블랙 더비 슈즈", { subs: ["loafers"], colors: ["brown"] }),
    ],
  },
  {
    id: "navy-blazer",
    title: "네이비 블레이저 비즈니스 캐주얼",
    mood: "classic",
    tpos: ["work", "formal"],
    temp: [12, 20],
    summary: "셔츠 + 블레이저 + 그레이 슬랙스. 회의, 소개 자리, 하객룩까지 커버.",
    tips: ["셔츠 맨 위 단추는 풀고 넥타이 없이", "로퍼면 발목이 보이게 9부 기장"],
    pieces: [
      p("outer", "blazer", "navy", "블레이저", 3, 4, "남성 네이비 블레이저", { subs: ["jacket"] }),
      p("top", "shirt", "white", "옥스포드 셔츠", 2, 3, "남성 화이트 옥스포드 셔츠", { colors: ["skyblue", "ivory"] }),
      p("bottom", "slacks", "grey", "울 슬랙스", 3, 4, "남성 그레이 울 슬랙스", { colors: ["charcoal", "beige"] }),
      p("shoes", "loafers", "brown", "페니 로퍼", 2, 4, "남성 브라운 페니 로퍼", { subs: ["derby"], colors: ["black"] }),
    ],
  },
  {
    id: "oxford-chino",
    title: "셔츠 + 치노 봄가을 기본",
    mood: "minimal",
    tpos: ["work", "casual", "date"],
    temp: [17, 24],
    summary: "하늘색 셔츠와 베이지 치노, 흰 스니커즈. 실패 없는 깔끔한 조합.",
    tips: ["셔츠 소매는 두 번 접어 팔뚝 반쯤", "치노는 밑단을 한 번 롤업하면 가벼워 보임"],
    pieces: [
      p("top", "shirt", "skyblue", "옥스포드 셔츠", 2, 3, "남성 스카이블루 옥스포드 셔츠", { colors: ["white", "ivory"] }),
      p("bottom", "chino", "beige", "치노 팬츠", 2, 3, "남성 베이지 치노 팬츠", { subs: ["slacks"], colors: ["ivory", "khaki"] }),
      p("shoes", "sneakers", "white", "레더 스니커즈", 2, 2, "남성 화이트 레더 스니커즈", { subs: ["loafers"] }),
    ],
  },
  {
    id: "cardigan-layer",
    title: "가디건 레이어드",
    mood: "minimal",
    tpos: ["casual", "date", "work"],
    temp: [14, 20],
    summary: "흰 티 위에 차콜 가디건, 진청 데님. 일교차 큰 날 벗었다 입었다 하기 좋음.",
    tips: ["가디건 단추는 맨 아래 하나만 풀기", "티셔츠 넥라인이 늘어나지 않은 것으로"],
    pieces: [
      p("outer", "cardigan", "charcoal", "니트 가디건", 2, 3, "남성 차콜 니트 가디건", { colors: ["navy", "grey", "black"] }),
      p("top", "tshirt", "white", "무지 반팔 티", 1, 2, "남성 화이트 무지 티셔츠", { subs: ["longsleeve"], colors: ["ivory"] }),
      p("bottom", "jeans", "indigo", "스트레이트 데님", 2, 2, "남성 생지 스트레이트 데님", { colors: ["denim", "black"] }),
      p("shoes", "sneakers", "white", "레더 스니커즈", 2, 2, "남성 화이트 레더 스니커즈"),
    ],
  },
  {
    id: "ma1-street",
    title: "MA-1 스트릿 캐주얼",
    mood: "street",
    tpos: ["casual"],
    temp: [6, 14],
    summary: "카키 블루종에 후드, 와이드 카고. 주말 외출용 편한 스트릿.",
    tips: ["후드는 블루종 밖으로 꺼내 입기", "카고는 발등에 살짝 쌓이는 기장"],
    pieces: [
      p("outer", "blouson", "khaki", "MA-1 블루종", 3, 2, "남성 카키 MA-1 블루종", { colors: ["olive", "black"] }),
      p("top", "hoodie", "grey", "후드 티셔츠", 3, 2, "남성 그레이 후드 티셔츠", { subs: ["sweatshirt"], colors: ["ivory", "black"] }),
      p("bottom", "cargo", "black", "와이드 카고 팬츠", 3, 2, "남성 블랙 와이드 카고 팬츠", { subs: ["jeans"], colors: ["charcoal", "indigo"] }),
      p("shoes", "sneakers", "black", "스니커즈", 2, 2, "남성 블랙 스니커즈", { colors: ["white", "grey"] }),
    ],
  },
  {
    id: "padding-weekend",
    title: "숏패딩 한파 주말룩",
    mood: "casual",
    tpos: ["casual"],
    temp: [-15, 3],
    summary: "블랙 숏패딩에 아이보리 맨투맨, 진청 데님. 추운 날 가장 따뜻하고 깔끔.",
    tips: ["패딩이 짧으면 하의는 일자핏으로 비율 맞추기", "안에 히트텍 한 장"],
    pieces: [
      p("outer", "padding", "black", "숏패딩", 5, 2, "남성 블랙 숏패딩", { colors: ["navy", "charcoal"] }),
      p("top", "sweatshirt", "ivory", "맨투맨", 3, 2, "남성 아이보리 맨투맨", { subs: ["knit", "hoodie"], colors: ["grey", "white"] }),
      p("bottom", "jeans", "indigo", "스트레이트 데님", 2, 2, "남성 생지 스트레이트 데님", { colors: ["black"] }),
      p("shoes", "sneakers", "white", "레더 스니커즈", 2, 2, "남성 화이트 레더 스니커즈", { subs: ["boots"] }),
    ],
  },
  {
    id: "trench-tonal",
    title: "트렌치 톤온톤",
    mood: "classic",
    tpos: ["date", "work"],
    temp: [10, 17],
    summary: "베이지 트렌치에 아이보리 니트, 베이지 치노. 밝은 톤온톤으로 부드러운 인상.",
    tips: ["트렌치 벨트는 뒤로 묶어 늘어뜨리기", "신발만 브라운으로 무게감"],
    pieces: [
      p("outer", "trench", "beige", "트렌치코트", 3, 4, "남성 베이지 트렌치코트", { subs: ["coat"], colors: ["camel"] }),
      p("top", "knit", "ivory", "니트", 3, 3, "남성 아이보리 니트", { colors: ["white", "beige"] }),
      p("bottom", "chino", "beige", "치노 팬츠", 2, 3, "남성 베이지 치노 팬츠", { subs: ["slacks"], colors: ["ivory", "brown"] }),
      p("shoes", "loafers", "brown", "로퍼", 2, 4, "남성 브라운 로퍼", { subs: ["derby", "boots"] }),
    ],
  },
  {
    id: "all-black",
    title: "올블랙 미니멀",
    mood: "minimal",
    tpos: ["date", "casual", "work"],
    temp: [5, 13],
    summary: "블랙 코트, 블랙 니트, 블랙 슬랙스. 소재 차이로 단조로움을 덜어낸 올블랙.",
    tips: ["니트는 울, 바지는 매끈한 소재로 질감 차이", "양말까지 블랙으로 끊김 없이"],
    pieces: [
      p("outer", "coat", "black", "싱글 코트", 4, 4, "남성 블랙 싱글 코트", { colors: ["charcoal"] }),
      p("top", "knit", "black", "터틀넥 니트", 3, 3, "남성 블랙 터틀넥 니트", { colors: ["charcoal"] }),
      p("bottom", "slacks", "black", "와이드 슬랙스", 3, 4, "남성 블랙 와이드 슬랙스"),
      p("shoes", "derby", "black", "더비 슈즈", 2, 4, "남성 블랙 더비 슈즈", { subs: ["boots", "loafers"] }),
    ],
  },
  {
    id: "summer-linen",
    title: "여름 셔츠 + 반바지",
    mood: "casual",
    tpos: ["casual", "date"],
    temp: [25, 35],
    summary: "흰 셔츠를 반팔 티 위에 걸치고 네이비 버뮤다. 더운 날 단정함 유지.",
    tips: ["셔츠는 단추를 다 풀고 셔츠 재킷처럼", "반바지는 무릎 위 3~5cm"],
    pieces: [
      p("top", "shirt", "white", "린넨 셔츠", 1, 3, "남성 화이트 린넨 셔츠", { subs: ["polo", "tshirt"], colors: ["ivory", "skyblue"] }),
      p("bottom", "shorts", "navy", "버뮤다 팬츠", 1, 2, "남성 네이비 버뮤다 팬츠", { colors: ["beige", "black", "khaki"] }),
      p("shoes", "sneakers", "white", "스니커즈", 2, 2, "남성 화이트 스니커즈", { subs: ["sandals", "loafers"] }),
    ],
  },
  {
    id: "summer-tee",
    title: "흰 티 + 슬랙스 여름 출근",
    mood: "minimal",
    tpos: ["work", "casual"],
    temp: [24, 33],
    summary: "두꺼운 흰 반팔 티와 블랙 슬랙스, 로퍼. 복장 자유인 회사의 여름 기본.",
    tips: ["티셔츠는 비침 없는 두께(200g 이상)", "로퍼는 페이크 삭스로 발목 드러내기"],
    pieces: [
      p("top", "tshirt", "white", "헤비 반팔 티", 1, 2, "남성 화이트 헤비웨이트 반팔 티셔츠", { subs: ["polo"], colors: ["black", "ivory"] }),
      p("bottom", "slacks", "black", "슬랙스", 2, 4, "남성 블랙 슬랙스", { colors: ["charcoal", "grey", "beige"] }),
      p("shoes", "loafers", "black", "로퍼", 2, 4, "남성 블랙 로퍼", { subs: ["derby", "sneakers"], colors: ["brown"] }),
    ],
  },
  {
    id: "navy-knit-date",
    title: "네이비 니트 데이트룩",
    mood: "minimal",
    tpos: ["date", "casual"],
    temp: [8, 16],
    summary: "네이비 니트 안에 흰 셔츠 깃만 살짝, 베이지 치노. 단정하면서 부드러운 인상.",
    tips: ["셔츠 깃과 소매 끝만 보이게", "니트는 몸에 붙지 않는 레귤러핏"],
    pieces: [
      p("top", "knit", "navy", "니트", 3, 3, "남성 네이비 울 니트", { colors: ["charcoal", "grey"] }),
      p("bottom", "chino", "beige", "치노 팬츠", 2, 3, "남성 베이지 치노 팬츠", { subs: ["slacks"], colors: ["ivory", "grey"] }),
      p("shoes", "loafers", "brown", "로퍼", 2, 4, "남성 브라운 로퍼", { subs: ["derby", "sneakers"], colors: ["white"] }),
      p("outer", "coat", "charcoal", "울 코트", 4, 4, "남성 차콜 울 코트", { subs: ["trench"], colors: ["camel", "black"] }),
    ],
  },
  {
    id: "gym-run",
    title: "러닝·헬스 기본",
    mood: "sporty",
    tpos: ["workout"],
    temp: [5, 30],
    summary: "땀 빨리 마르는 반팔과 조거, 러닝화. 추우면 위에 바람막이.",
    tips: ["면 티셔츠는 땀이 식어 추움, 기능성 소재로", "러닝화는 500~800km마다 교체"],
    pieces: [
      p("top", "tshirt", "black", "드라이핏 반팔", 1, 1, "남성 기능성 반팔 티셔츠", { subs: ["longsleeve"], colors: ["grey", "white", "navy"] }),
      p("bottom", "jogger", "charcoal", "트레이닝 조거", 2, 1, "남성 트레이닝 조거 팬츠", { subs: ["shorts"], colors: ["black", "grey", "navy"] }),
      p("shoes", "running", "grey", "러닝화", 2, 1, "남성 러닝화", { colors: ["black", "white", "navy"] }),
    ],
  },
  {
    id: "wedding-guest",
    title: "차콜 셋업 하객룩",
    mood: "classic",
    tpos: ["formal", "work"],
    temp: [8, 24],
    summary: "차콜 재킷과 슬랙스를 맞춰 입고 흰 셔츠, 검정 구두. 결혼식·상견례 어디든 무난.",
    tips: ["신랑보다 튀지 않게 블랙·화이트 셋업은 피하기", "바지 기장은 구두 등에 살짝 닿을 정도"],
    pieces: [
      p("outer", "blazer", "charcoal", "셋업 재킷", 3, 5, "남성 차콜 셋업 재킷", { subs: ["jacket"], colors: ["navy", "grey"] }),
      p("top", "shirt", "white", "드레스 셔츠", 2, 4, "남성 화이트 드레스 셔츠", { colors: ["skyblue"] }),
      p("bottom", "slacks", "charcoal", "셋업 슬랙스", 3, 5, "남성 차콜 셋업 슬랙스", { colors: ["navy", "grey", "black"] }),
      p("shoes", "derby", "black", "더비 슈즈", 2, 5, "남성 블랙 더비 슈즈", { subs: ["loafers"] }),
    ],
  },
  {
    id: "denim-jacket",
    title: "데님 재킷 봄 데일리",
    mood: "casual",
    tpos: ["casual", "date"],
    temp: [13, 21],
    summary: "데님 재킷에 흰 티, 검정 슬랙스로 위아래 톤을 나눈 봄가을 기본기.",
    tips: ["데님 위아래(청청)는 톤 차이가 확실할 때만", "재킷 소매를 한 번 접으면 가벼워 보임"],
    pieces: [
      p("outer", "jacket", "denim", "데님 재킷", 2, 2, "남성 데님 트러커 재킷", { colors: ["indigo"] }),
      p("top", "tshirt", "white", "무지 반팔 티셔츠", 1, 2, "남성 화이트 무지 티셔츠", { colors: ["ivory", "grey"] }),
      p("bottom", "slacks", "black", "슬랙스", 2, 3, "남성 블랙 슬랙스", { subs: ["chino"], colors: ["charcoal", "beige"] }),
      p("shoes", "sneakers", "white", "레더 스니커즈", 2, 2, "남성 화이트 레더 스니커즈"),
    ],
  },
  {
    id: "polo-summer",
    title: "폴로 셔츠 여름 출근",
    mood: "classic",
    tpos: ["work", "date"],
    temp: [22, 31],
    summary: "카라가 있어 반팔이어도 단정한 폴로 셔츠. 베이지 치노와 로퍼면 여름 비즈니스 캐주얼 완성.",
    tips: ["폴로 셔츠는 바지 안에 넣어 입으면 더 단정", "맨발 로퍼는 페이크 삭스 필수"],
    pieces: [
      p("top", "polo", "navy", "폴로 셔츠", 1, 3, "남성 네이비 피케 폴로 셔츠", { colors: ["white", "black", "skyblue"] }),
      p("bottom", "chino", "beige", "치노 팬츠", 2, 3, "남성 베이지 치노 팬츠", { subs: ["slacks"], colors: ["ivory", "grey"] }),
      p("shoes", "loafers", "brown", "페니 로퍼", 2, 4, "남성 브라운 페니 로퍼", { subs: ["derby"], colors: ["black"] }),
    ],
  },
  {
    id: "shorts-weekend",
    title: "반바지 주말 산책",
    mood: "casual",
    tpos: ["casual"],
    temp: [25, 35],
    summary: "흰 티와 네이비 반바지, 흰 스니커즈. 덥지만 대충 입은 것처럼 보이지 않는 조합.",
    tips: ["반바지 기장은 무릎 위 5cm 안팎", "티셔츠는 목이 늘어나지 않은 것으로"],
    pieces: [
      p("top", "tshirt", "white", "무지 반팔 티셔츠", 1, 2, "남성 화이트 무지 티셔츠", { colors: ["grey", "black", "ivory"] }),
      p("bottom", "shorts", "navy", "버뮤다 팬츠", 1, 2, "남성 네이비 버뮤다 팬츠", { colors: ["beige", "khaki", "black"] }),
      p("shoes", "sneakers", "white", "스니커즈", 2, 2, "남성 화이트 스니커즈"),
    ],
  },
  {
    id: "hoodie-cargo",
    title: "후드 + 카고 스트릿",
    mood: "street",
    tpos: ["casual"],
    temp: [14, 22],
    summary: "그레이 후드에 올리브 카고 팬츠. 넉넉한 실루엣으로 편하게, 신발은 검정으로 무게 잡기.",
    tips: ["상의와 하의 둘 다 크면 부해 보이니 한쪽은 정핏", "후드 끈은 양쪽 길이를 맞추기"],
    pieces: [
      p("top", "hoodie", "grey", "후드 티셔츠", 3, 1, "남성 그레이 후드 티셔츠", { subs: ["sweatshirt"], colors: ["charcoal", "black", "ivory"] }),
      p("bottom", "cargo", "olive", "카고 팬츠", 2, 2, "남성 올리브 카고 팬츠", { subs: ["jogger"], colors: ["khaki", "black", "beige"] }),
      p("shoes", "sneakers", "black", "스니커즈", 2, 2, "남성 블랙 스니커즈", { colors: ["white"] }),
    ],
  },
  {
    id: "fleece-weekend",
    title: "플리스 주말 캐주얼",
    mood: "casual",
    tpos: ["casual"],
    temp: [2, 12],
    summary: "아이보리 플리스에 차콜 맨투맨, 데님. 패딩은 부담스럽고 코트는 과한 날.",
    tips: ["플리스는 지퍼를 끝까지 올리면 둔해 보이니 반쯤", "보풀이 잘 생기니 뒤집어서 세탁"],
    pieces: [
      p("outer", "fleece", "ivory", "플리스 재킷", 3, 2, "남성 아이보리 플리스 재킷", { subs: ["cardigan"], colors: ["beige", "black", "navy"] }),
      p("top", "sweatshirt", "charcoal", "맨투맨", 3, 2, "남성 차콜 맨투맨", { subs: ["hoodie", "knit"], colors: ["grey", "navy", "black"] }),
      p("bottom", "jeans", "denim", "데님 팬츠", 3, 2, "남성 스트레이트 데님 팬츠", { colors: ["indigo"] }),
      p("shoes", "sneakers", "white", "스니커즈", 2, 2, "남성 화이트 스니커즈", { colors: ["black"] }),
    ],
  },
  {
    id: "boots-date",
    title: "차콜 코트 + 부츠 데이트",
    mood: "minimal",
    tpos: ["date", "casual"],
    temp: [-3, 9],
    summary: "아이보리 니트로 얼굴 주변을 밝히고, 진청 데님과 브라운 부츠로 겨울 무드.",
    tips: ["부츠는 바지 밑단이 쌓이지 않게 기장 정리", "밝은 니트는 코트 안에서만 보여도 충분"],
    pieces: [
      p("outer", "coat", "charcoal", "울 코트", 4, 4, "남성 차콜 울 코트", { colors: ["black", "navy", "camel"] }),
      p("top", "knit", "ivory", "아이보리 니트", 3, 3, "남성 아이보리 니트", { colors: ["white", "beige"] }),
      p("bottom", "jeans", "indigo", "진청 데님", 3, 2, "남성 진청 데님 팬츠", { colors: ["denim", "black"] }),
      p("shoes", "boots", "brown", "첼시 부츠", 3, 3, "남성 브라운 첼시 부츠", { subs: ["derby"], colors: ["black"] }),
    ],
  },
  {
    id: "blouson-slacks",
    title: "블루종 + 슬랙스 저녁 약속",
    mood: "minimal",
    tpos: ["date", "casual"],
    temp: [8, 16],
    summary: "블랙 블루종에 밝은 니트, 그레이 슬랙스와 로퍼로 캐주얼과 단정 사이.",
    tips: ["블루종은 허리선에서 끝나는 기장이 다리가 길어 보임", "로퍼 대신 흰 스니커즈도 OK"],
    pieces: [
      p("outer", "blouson", "black", "블루종", 3, 3, "남성 블랙 블루종", { subs: ["jacket"], colors: ["navy", "khaki"] }),
      p("top", "knit", "ivory", "니트", 3, 3, "남성 아이보리 니트", { subs: ["sweatshirt"], colors: ["white", "grey"] }),
      p("bottom", "slacks", "grey", "그레이 슬랙스", 3, 4, "남성 그레이 슬랙스", { colors: ["charcoal", "black"] }),
      p("shoes", "loafers", "black", "로퍼", 2, 4, "남성 블랙 로퍼", { subs: ["derby", "sneakers"], colors: ["brown", "white"] }),
    ],
  },
  // 2026-12 추가: 무신사 코디 스냅(겨울)에서 고른 조합. 크롭·과한 볼륨·코발트 상의는 취향에 맞게 바꿨다
];

export interface PieceMatch {
  piece: LookPiece;
  item?: Item;
  /** exact: 같은 종류·색 계열, similar: 대체 가능 */
  quality?: "exact" | "similar";
}

export interface LookMatch {
  look: Look;
  pieces: PieceMatch[];
  owned: number;
  total: number;
}

function pieceScore(piece: LookPiece, item: Item): number {
  if (item.category !== piece.category) return -1;
  const c = item.colors[0];
  if (!c) return -1;
  const subExact = item.sub === piece.sub;
  const subAlt = piece.altSubs?.includes(item.sub) ?? false;
  if (!subExact && !subAlt) return -1;
  const colorExact = family(c) === family(piece.color);
  const colorAlt = piece.altColors?.some((a) => family(a) === family(c)) ?? false;
  if (!colorExact && !colorAlt) return -1;
  let s = 0;
  s += subExact ? 3 : 1.5;
  s += colorExact ? (c === piece.color ? 3 : 2.5) : 1;
  s -= Math.abs(item.warmth - piece.warmth) * 0.5;
  s -= Math.abs(item.formality - piece.formality) * 0.4;
  return s;
}

/** 룩의 각 조각을 옷장에서 가장 비슷한 옷과 짝짓는다. 한 옷은 한 조각에만 쓴다. */
export function matchLook(look: Look, closet: Item[]): LookMatch {
  const used = new Set<string>();
  const pieces: PieceMatch[] = look.pieces.map((piece) => {
    let best: Item | undefined;
    let bestScore = -1;
    for (const it of closet) {
      // 넣어 둔 옷·빨래 바구니 옷으로는 지금 입을 수 있는 룩이 아니다
      if (used.has(it.id) || it.stored || it.inLaundry) continue;
      const s = pieceScore(piece, it);
      if (s > bestScore) {
        best = it;
        bestScore = s;
      }
    }
    if (!best || bestScore < 0) return { piece };
    used.add(best.id);
    const exact = best.sub === piece.sub && best.colors[0] !== undefined && family(best.colors[0]) === family(piece.color);
    return { piece, item: best, quality: exact ? "exact" : "similar" };
  });
  const owned = pieces.filter((x) => x.item).length;
  return { look, pieces, owned, total: pieces.length };
}

/** 오늘 기온·자리에 맞는 룩을, 옷장으로 완성 가능한 것부터. */
export function rankLooks(closet: Item[], opts: { temp?: number; tpo?: Tpo } = {}): LookMatch[] {
  return LOOKS.map((l) => matchLook(l, closet))
    .map((m) => {
      let s = m.owned / m.total;
      if (opts.temp !== undefined) {
        const [lo, hi] = m.look.temp;
        const d = opts.temp < lo ? lo - opts.temp : opts.temp > hi ? opts.temp - hi : 0;
        s -= Math.min(1, d / 8);
      }
      if (opts.tpo && !m.look.tpos.includes(opts.tpo)) s -= 0.6;
      return { m, s };
    })
    .sort((a, b) => b.s - a.s)
    .map((x) => x.m);
}

export function lookFits(look: Look, temp: number): boolean {
  return temp >= look.temp[0] - 2 && temp <= look.temp[1] + 2;
}

export interface SavedOutfit {
  id: string;
  title: string;
  itemIds: string[];
  lookId?: string;
  createdAt: string;
  /** 즐겨찾기 */
  pinned?: boolean;
  /** 입는 계절 */
  seasons?: Season[];
  /** 입는 법 (단추, 레이어드 등). AI 착장 이미지에도 쓴다 */
  styling?: string;
}

export const SEASON_LABEL: Record<Season, string> = { spring: "봄", summer: "여름", fall: "가을", winter: "겨울" };
/** month: 0~11 */
export const seasonOf = (month: number): Season =>
  month >= 2 && month <= 4 ? "spring" : month >= 5 && month <= 7 ? "summer" : month >= 8 && month <= 10 ? "fall" : "winter";

/** 룩의 기온 범위로 입는 계절. 봄·가을은 기온이 같아 함께 묶인다 */
export function lookSeasons([lo, hi]: [number, number]): Season[] {
  const s: Season[] = [];
  if (hi >= 10 && lo <= 20) s.push("spring");
  if (hi >= 25) s.push("summer");
  if (hi >= 10 && lo <= 20) s.push("fall");
  if (lo <= 3) s.push("winter");
  return s;
}

/** 옷장으로 완성되는 룩을 "내 코디"로 미리 만들어 둔다 (처음 실행 시). */
export function seedOutfits(closet: Item[], createdAt: string): SavedOutfit[] {
  return LOOKS.map((l) => matchLook(l, closet))
    .filter((m) => m.owned === m.total)
    .map((m) => ({
      id: "seed-" + m.look.id,
      title: m.look.title,
      itemIds: m.pieces.map((p) => p.item!.id),
      lookId: m.look.id,
      createdAt,
    }));
}
