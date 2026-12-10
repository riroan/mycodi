import { family } from "./color";
import type { Category, ColorKey, Formality, Item, Tpo, Warmth } from "./types";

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
  {
    id: "aviator-henley",
    title: "항공 패딩 + 헨리넥 겨울 캐주얼",
    mood: "casual",
    tpos: ["casual", "date"],
    temp: [-5, 5],
    summary: "차콜 항공 패딩 안에 베이지 헨리넥, 생지 와이드 데님. 무채색 겉옷에 따뜻한 색을 한 겹 넣는 조합.",
    tips: ["헨리넥 안에 흰 긴팔 티를 받쳐 목선을 정리", "차콜 니트 머플러와 볼캡으로 마무리"],
    pieces: [
      p("outer", "padding", "charcoal", "항공 패딩 점퍼", 5, 2, "남성 차콜 항공 패딩 점퍼", { subs: ["blouson"], colors: ["grey", "black", "olive"] }),
      p("top", "knit", "beige", "헨리넥 니트", 3, 2, "남성 베이지 헨리넥 니트", { colors: ["ivory", "camel"] }),
      p("bottom", "jeans", "indigo", "생지 와이드 데님", 3, 2, "남성 생지 와이드 데님", { colors: ["denim", "black"] }),
      p("shoes", "boots", "black", "패딩 슈즈", 4, 2, "남성 블랙 패딩 슈즈", { subs: ["sneakers"] }),
    ],
  },
  {
    id: "light-down-hood",
    title: "경량 패딩 + 후드 레이어드",
    mood: "casual",
    tpos: ["casual"],
    temp: [-4, 6],
    summary: "그레이 경량 패딩 안에 블랙 후드를 겹쳐 후드만 밖으로. 생지 데님과 블랙 부츠로 무게를 아래에 둔다.",
    tips: ["후드 집업이면 패딩 지퍼를 반쯤 열어 세로 라인", "체크 머플러 하나로 포인트"],
    pieces: [
      p("outer", "padding", "grey", "경량 패딩", 4, 2, "남성 그레이 경량 패딩 점퍼", { colors: ["charcoal", "black"] }),
      p("top", "hoodie", "black", "후드 집업", 3, 1, "남성 블랙 후드 집업", { subs: ["sweatshirt"], colors: ["charcoal"] }),
      p("bottom", "jeans", "indigo", "생지 데님", 3, 2, "남성 생지 데님 팬츠", { colors: ["denim", "black"] }),
      p("shoes", "boots", "black", "방한 부츠", 4, 2, "남성 블랙 방한 부츠", { subs: ["sneakers"] }),
    ],
  },
  {
    id: "longcoat-lightdenim",
    title: "블랙 롱코트 + 연청 데님",
    mood: "minimal",
    tpos: ["date", "casual"],
    temp: [-3, 8],
    summary: "검은 롱코트에 그레이 니트, 연청 와이드 데님. 코트의 무게를 밝은 데님이 덜어 준다.",
    tips: ["니트는 엉덩이를 덮는 기장으로", "회색 체크 머플러를 한 번 둘러 코트 깃 안으로"],
    pieces: [
      p("outer", "coat", "black", "롱 코트", 4, 4, "남성 블랙 롱 코트", { colors: ["charcoal"] }),
      p("top", "knit", "grey", "라운드 니트", 3, 3, "남성 그레이 라운드 니트", { colors: ["beige", "ivory"] }),
      p("bottom", "jeans", "denim", "연청 와이드 데님", 2, 2, "남성 연청 와이드 데님", { colors: ["skyblue"] }),
      p("shoes", "derby", "black", "더비 슈즈", 2, 4, "남성 블랙 더비 슈즈", { subs: ["boots", "loafers"] }),
    ],
  },
  {
    id: "halfcoat-olive",
    title: "하프 코트 + 터틀넥 + 올리브 카고",
    mood: "casual",
    tpos: ["casual", "date"],
    temp: [-3, 7],
    summary: "블랙 하프 코트와 블랙 터틀넥으로 위를 묶고 올리브 카고로 색을 하나만 넣은 겨울 데일리.",
    tips: ["브라운 머플러를 길게 늘어뜨려 세로 라인", "신발은 브라운 부츠나 무톤 슬리퍼로 따뜻하게"],
    pieces: [
      p("outer", "coat", "black", "하프 코트", 4, 3, "남성 블랙 하프 발마칸 코트", { colors: ["charcoal"] }),
      p("top", "knit", "black", "터틀넥 니트", 3, 3, "남성 블랙 터틀넥 니트", { colors: ["charcoal"] }),
      p("bottom", "cargo", "olive", "유틸리티 카고 팬츠", 3, 2, "남성 올리브 카고 팬츠", { subs: ["chino"], colors: ["khaki"] }),
      p("shoes", "boots", "brown", "브라운 부츠", 4, 2, "남성 브라운 스웨이드 부츠", { colors: ["camel"] }),
    ],
  },
  {
    id: "peacoat-knitpolo",
    title: "피코트 + 니트 폴로",
    mood: "classic",
    tpos: ["date", "casual"],
    temp: [-2, 8],
    summary: "블랙 피코트 안에 오트밀 니트 폴로, 워싱 블랙 와이드 데님. 캐주얼한 하의에 코트로 단정함을 더한다.",
    tips: ["추운 날은 코트 안에 경량 후드 다운을 겹쳐 후드만 꺼내기", "폴로 칼라는 코트 깃 위로 꺼내 얼굴을 밝게"],
    pieces: [
      p("outer", "coat", "black", "피코트", 4, 3, "남성 블랙 피코트", { colors: ["navy", "charcoal"] }),
      p("top", "polo", "ivory", "니트 폴로", 2, 3, "남성 오트밀 니트 폴로", { subs: ["knit"], colors: ["beige"] }),
      p("bottom", "jeans", "black", "워싱 블랙 와이드 데님", 3, 2, "남성 워싱 블랙 와이드 데님", { colors: ["charcoal"] }),
      p("shoes", "boots", "black", "레더 부츠", 3, 3, "남성 블랙 레더 부츠", { subs: ["derby"] }),
    ],
  },
  {
    id: "brown-puffer",
    title: "브라운 숏패딩 + 아이보리 니트",
    mood: "casual",
    tpos: ["casual", "date"],
    temp: [-6, 4],
    summary: "브라운 숏패딩에 아이보리 니트, 진청 와이드 데님. 검정 패딩보다 부드럽고 얼굴이 밝아 보인다.",
    tips: ["블루 스트라이프 머플러로 색 포인트는 소품에만", "닥터마틴 같은 블랙 더비로 아래를 잡기"],
    pieces: [
      p("outer", "padding", "brown", "숏패딩", 5, 2, "남성 브라운 숏패딩", { colors: ["camel", "charcoal"] }),
      p("top", "knit", "ivory", "라운드 니트", 3, 3, "남성 아이보리 라운드 니트", { colors: ["beige", "white"] }),
      p("bottom", "jeans", "indigo", "와이드 데님", 2, 2, "남성 진청 와이드 데님", { colors: ["denim"] }),
      p("shoes", "derby", "black", "레더 더비", 2, 3, "남성 블랙 3홀 더비", { subs: ["boots"] }),
    ],
  },
  {
    id: "shearling-bomber",
    title: "시어링 봄버 + 워크 부츠",
    mood: "street",
    tpos: ["casual"],
    temp: [-4, 5],
    summary: "다크 그린 시어링 칼라 봄버에 스트라이프 니트, 생지 데님, 탠 워크 부츠. 러기드한 겨울 캐주얼.",
    tips: ["니트 스트라이프는 가늘고 톤 다운된 것으로", "추운 날은 머플러를 머리에 둘러 후드처럼"],
    pieces: [
      p("outer", "blouson", "olive", "시어링 봄버", 4, 2, "남성 시어링 칼라 봄버 재킷", { subs: ["jacket"], colors: ["khaki", "black"] }),
      p("top", "knit", "grey", "스트라이프 니트", 3, 2, "남성 스트라이프 라운드 니트", { colors: ["charcoal", "navy"] }),
      p("bottom", "jeans", "indigo", "생지 데님", 3, 2, "남성 생지 스트레이트 데님", { colors: ["denim", "black"] }),
      p("shoes", "boots", "camel", "워크 부츠", 4, 2, "남성 탠 워크 부츠", { colors: ["brown"] }),
    ],
  },
  {
    id: "suede-black",
    title: "스웨이드 재킷 + 올블랙",
    mood: "minimal",
    tpos: ["date", "casual"],
    temp: [5, 14],
    summary: "블랙 반폴라와 블랙 데님 위에 브라운 스웨이드 재킷 하나. 무채색에 갈색만 얹어 성숙하고 시크하게.",
    tips: ["가방도 다크 브라운으로 맞추면 완성도가 올라감", "데님은 커브드나 스트레이트, 너무 넓지 않게"],
    pieces: [
      p("outer", "jacket", "brown", "스웨이드 재킷", 3, 3, "남성 브라운 스웨이드 재킷", { subs: ["blouson"], colors: ["black"] }),
      p("top", "knit", "black", "반폴라 니트", 2, 3, "남성 블랙 반폴라 니트", { colors: ["charcoal"] }),
      p("bottom", "jeans", "black", "블랙 데님", 2, 2, "남성 블랙 데님 팬츠", { colors: ["charcoal"] }),
      p("shoes", "derby", "black", "더비 슈즈", 2, 4, "남성 블랙 더비 슈즈", { subs: ["loafers", "boots"], colors: ["brown"] }),
    ],
  },
  {
    id: "reversible-chelsea",
    title: "리버서블 숏패딩 + 슬랙스 + 첼시",
    mood: "minimal",
    tpos: ["date", "casual", "work"],
    temp: [-5, 5],
    summary: "블랙 숏패딩에 라이트 그레이 니트, 블랙 와이드 슬랙스, 브라운 스웨이드 첼시. 패딩을 입어도 단정한 자리에 갈 수 있다.",
    tips: ["니트 안에 블랙 터틀넥을 받쳐 목까지 따뜻하게", "레드 머플러나 카멜 장갑으로 따뜻한 색 한 점"],
    pieces: [
      p("outer", "padding", "black", "숏패딩", 4, 2, "남성 블랙 리버서블 숏패딩", { subs: ["fleece"], colors: ["ivory", "charcoal"] }),
      p("top", "knit", "grey", "리브드 니트", 3, 3, "남성 라이트 그레이 리브드 니트", { colors: ["ivory"] }),
      p("bottom", "slacks", "black", "와이드 슬랙스", 3, 4, "남성 블랙 속기모 와이드 슬랙스", { colors: ["charcoal"] }),
      p("shoes", "boots", "brown", "스웨이드 첼시 부츠", 3, 3, "남성 브라운 스웨이드 첼시 부츠", { colors: ["camel"] }),
    ],
  },
  // 2026-12 추가: 예전 Obsidian 메모(가을 색상 조합 최종표·겨울 레이어드·여름 코디)에서 옮긴 조합
  {
    id: "navy-v-grey",
    title: "네이비 브이넥 + 그레이 슬랙스",
    mood: "classic",
    tpos: ["date", "work"],
    temp: [8, 18],
    summary: "소개팅 정석. 네이비 울 브이넥, 그레이 슬랙스, 블랙 더비만으로 단정하게.",
    tips: ["브이넥 안에 크림 셔츠 칼라를 받치면 얼굴이 밝아짐", "겨울엔 블랙 코트를 걸치고 하의를 차콜로"],
    pieces: [
      p("top", "knit", "navy", "울 브이넥 니트", 3, 3, "남성 네이비 울 브이넥 니트", { colors: ["charcoal"] }),
      p("bottom", "slacks", "grey", "그레이 슬랙스", 3, 4, "남성 그레이 스트레이트 슬랙스", { colors: ["charcoal"] }),
      p("shoes", "derby", "black", "더비 슈즈", 2, 4, "남성 블랙 더비 슈즈", { subs: ["loafers"] }),
    ],
  },
  {
    id: "ivory-mock-brown",
    title: "아이보리 모크넥 + 브라운 치노",
    mood: "minimal",
    tpos: ["casual", "date"],
    temp: [10, 18],
    summary: "아이보리 모크넥과 다크 브라운 치노. 밝은 위, 진한 아래로 부드럽지만 흐리지 않게.",
    tips: ["치노는 원턱이면 배 라인이 덜 드러남", "신발은 흰 레더 스니커즈나 브라운 더비"],
    pieces: [
      p("top", "knit", "ivory", "모크넥 니트", 3, 3, "남성 아이보리 모크넥 니트", { colors: ["white", "beige"] }),
      p("bottom", "chino", "brown", "브라운 치노", 2, 3, "남성 다크 브라운 원턱 치노", { subs: ["slacks"] }),
      p("shoes", "sneakers", "white", "레더 스니커즈", 2, 2, "남성 화이트 레더 스니커즈", { subs: ["derby"], colors: ["brown"] }),
    ],
  },
  {
    id: "charcoal-black-denim",
    title: "차콜 니트 + 블랙 데님",
    mood: "minimal",
    tpos: ["casual", "date"],
    temp: [8, 16],
    summary: "차콜 크루넥에 블랙 데님. 어두운 톤온톤이라 가장 슬림해 보이는 조합.",
    tips: ["니트 밑단과 목에 흰 티를 살짝 보이게", "신발을 흰색으로 해서 아래가 무겁지 않게"],
    pieces: [
      p("top", "knit", "charcoal", "크루넥 니트", 3, 3, "남성 차콜 크루넥 니트", { colors: ["grey"] }),
      p("bottom", "jeans", "black", "블랙 데님", 2, 2, "남성 블랙 세미와이드 데님"),
      p("shoes", "sneakers", "white", "화이트 스니커즈", 2, 2, "남성 화이트 레더 스니커즈"),
    ],
  },
  {
    id: "grey-knit-olive",
    title: "그레이 헤비 니트 + 올리브 치노",
    mood: "casual",
    tpos: ["casual"],
    temp: [6, 15],
    summary: "그레이 헤비 니트에 올리브 커브드 치노. 무채색 상의에 하의만 색을 넣은 주말 조합.",
    tips: ["올리브 상하의는 군복 느낌이라 피하기", "겨울엔 블랙 맨투맨 + 그레이 후드집업으로 바꿔 입기"],
    pieces: [
      p("top", "knit", "grey", "헤비 니트", 4, 2, "남성 그레이 헤비 라운드 니트", { subs: ["sweatshirt"], colors: ["charcoal"] }),
      p("bottom", "chino", "olive", "올리브 치노", 2, 2, "남성 올리브 커브드 치노", { subs: ["cargo"], colors: ["khaki"] }),
      p("shoes", "sneakers", "white", "화이트 스니커즈", 2, 2, "남성 화이트 레더 스니커즈", { colors: ["beige"] }),
    ],
  },
  {
    id: "burgundy-cardigan",
    title: "버건디 가디건 + 그레이 슬랙스",
    mood: "classic",
    tpos: ["date", "casual"],
    temp: [10, 18],
    summary: "흰 티 위에 버건디 가디건, 그레이 슬랙스. 무채색 사이에 깊은 색 하나로 분위기를 낸다.",
    tips: ["하의를 진청 데님으로 바꿔도 잘 어울림", "가디건은 열어 입어 세로 라인"],
    pieces: [
      p("outer", "cardigan", "burgundy", "버건디 가디건", 2, 3, "남성 버건디 니트 가디건"),
      p("top", "tshirt", "white", "무지 티", 1, 2, "남성 화이트 무지 긴팔 티셔츠", { subs: ["longsleeve"], colors: ["grey"] }),
      p("bottom", "slacks", "grey", "그레이 슬랙스", 3, 4, "남성 그레이 슬랙스", { subs: ["jeans"], colors: ["charcoal", "indigo"] }),
      p("shoes", "derby", "black", "더비 슈즈", 2, 4, "남성 블랙 더비 슈즈", { subs: ["loafers"] }),
    ],
  },
  {
    id: "brown-henley-black",
    title: "브라운 헨리넥 + 블랙 데님",
    mood: "casual",
    tpos: ["date", "casual"],
    temp: [8, 16],
    summary: "브라운 긴팔 헨리넥에 블랙 데님, 블랙 더비. 단추 몇 개로 남자다운 인상.",
    tips: ["헨리넥 단추는 맨 위 하나만 풀기", "크림 데님으로 바꾸면 더 부드러운 분위기"],
    pieces: [
      p("top", "knit", "brown", "헨리넥 니트", 2, 2, "남성 브라운 헨리넥 니트", { subs: ["longsleeve"], colors: ["camel"] }),
      p("bottom", "jeans", "black", "블랙 데님", 2, 2, "남성 블랙 스트레이트 데님", { colors: ["ivory"] }),
      p("shoes", "derby", "black", "더비 슈즈", 2, 4, "남성 블랙 더비 슈즈", { subs: ["boots"] }),
    ],
  },
  {
    id: "cream-cord-charcoal",
    title: "크림 코듀로이 셔츠 + 차콜 슬랙스",
    mood: "classic",
    tpos: ["date", "work"],
    temp: [10, 18],
    summary: "크림 코듀로이 셔츠에 차콜 슬랙스. 결이 있는 밝은 상의와 어두운 하의로 부드럽고 고급스럽게.",
    tips: ["셔츠는 바지에 넣지 않고 단독으로", "크림 데님처럼 하의까지 밝으면 부해 보이니 피하기"],
    pieces: [
      p("top", "shirt", "ivory", "코듀로이 셔츠", 3, 3, "남성 크림 코듀로이 셔츠", { colors: ["beige", "white"] }),
      p("bottom", "slacks", "charcoal", "차콜 슬랙스", 3, 4, "남성 차콜 스트레이트 슬랙스", { colors: ["black", "brown"] }),
      p("shoes", "derby", "black", "더비 슈즈", 2, 4, "남성 블랙 더비 슈즈", { subs: ["loafers"], colors: ["brown"] }),
    ],
  },
  {
    id: "quarterzip-collar",
    title: "네이비 쿼터집 + 셔츠 칼라",
    mood: "casual",
    tpos: ["date", "casual"],
    temp: [4, 13],
    summary: "네이비 쿼터집 안에 크림 셔츠를 받쳐 칼라만 꺼내고 베이지 치노. 겨울 소개팅용 캐주얼.",
    tips: ["칼라가 얼굴 쪽을 밝혀 줌", "맨투맨·쿼터집은 총장 71cm 이상으로 밑단이 골반에 오게"],
    pieces: [
      p("top", "sweatshirt", "navy", "쿼터집 스웨트셔츠", 3, 2, "남성 네이비 쿼터집 스웨트셔츠", { subs: ["knit"], colors: ["charcoal"] }),
      p("bottom", "chino", "beige", "베이지 치노", 2, 3, "남성 베이지 와이드 치노", { subs: ["slacks"], colors: ["grey"] }),
      p("shoes", "sneakers", "white", "화이트 스니커즈", 2, 2, "남성 화이트 레더 스니커즈", { subs: ["derby"] }),
    ],
  },
  {
    id: "hoodzip-tonal",
    title: "그레이 후드집업 다크 톤온톤",
    mood: "casual",
    tpos: ["casual"],
    temp: [4, 13],
    summary: "그레이 후드집업을 열고 안에 블랙 맨투맨, 아래는 차콜 속기모 슬랙스. 편하지만 늘어져 보이지 않는 주말룩.",
    tips: ["집업은 열어 입어 세로 라인", "밑단 시보리가 배 위에 걸리지 않는 기장으로"],
    pieces: [
      p("top", "hoodie", "grey", "후드 집업", 3, 1, "남성 그레이 기모 후드 집업", { subs: ["sweatshirt"], colors: ["charcoal"] }),
      p("bottom", "slacks", "charcoal", "속기모 슬랙스", 4, 3, "남성 차콜 속기모 와이드 슬랙스", { subs: ["jogger"], colors: ["black", "grey"] }),
      p("shoes", "sneakers", "black", "블랙 스니커즈", 2, 2, "남성 블랙 캔버스 스니커즈", { colors: ["white"] }),
    ],
  },
  {
    id: "standcollar-linen",
    title: "스탠드카라 셔츠 + 그레이 슬랙스 + 로퍼",
    mood: "minimal",
    tpos: ["work", "date"],
    temp: [22, 31],
    summary: "스탠드카라 린넨 셔츠, 미디엄 그레이 와이드 슬랙스, 블랙 페니 로퍼. 깃이 없어 덥지 않으면서 단정하다.",
    tips: ["셔츠는 가볍게 넣고 여유를 조금 빼서 배 라인 가리기", "로퍼는 발목이 보이는 기장으로"],
    pieces: [
      p("top", "shirt", "white", "스탠드카라 린넨 셔츠", 1, 3, "남성 스탠드카라 린넨 셔츠", { colors: ["ivory", "beige"] }),
      p("bottom", "slacks", "grey", "와이드 슬랙스", 2, 4, "남성 미디엄 그레이 와이드 슬랙스", { colors: ["charcoal", "black"] }),
      p("shoes", "loafers", "black", "페니 로퍼", 2, 4, "남성 블랙 페니 로퍼"),
    ],
  },
  {
    id: "linen-resort",
    title: "린넨 톤온톤 리조트",
    mood: "minimal",
    tpos: ["casual", "date"],
    temp: [25, 35],
    summary: "아이보리 린넨 반팔 셔츠, 오트밀 린넨 슬랙스, 블랙 샌들. 밝은 톤온톤에 신발로 끝을 잡는 여름 조합.",
    tips: ["상하가 모두 밝으니 신발·가방은 블랙으로", "린넨 구김은 스팀으로 한 번만 펴기"],
    pieces: [
      p("top", "shirt", "ivory", "린넨 반팔 셔츠", 1, 2, "남성 아이보리 린넨 반팔 셔츠", { colors: ["white", "beige"] }),
      p("bottom", "slacks", "beige", "린넨 와이드 슬랙스", 1, 3, "남성 오트밀 린넨 와이드 슬랙스", { colors: ["ivory"] }),
      p("shoes", "sandals", "black", "레더 샌들", 1, 2, "남성 블랙 레더 스트랩 샌들", { subs: ["loafers"] }),
    ],
  },
  {
    id: "black-summer",
    title: "여름 블랙 톤온톤",
    mood: "minimal",
    tpos: ["date", "casual"],
    temp: [24, 33],
    summary: "블랙 루즈핏 반팔 셔츠, 블랙 린넨 커브드 팬츠, 블랙 로퍼. 가장 안전하게 멋있어 보이는 여름 올블랙.",
    tips: ["루즈핏 셔츠라 체형 커버가 됨", "소재를 린넨·피그먼트로 달리해 단조로움 피하기"],
    pieces: [
      p("top", "shirt", "black", "루즈핏 반팔 셔츠", 1, 3, "남성 블랙 루즈핏 반팔 셔츠", { colors: ["charcoal"] }),
      p("bottom", "slacks", "black", "린넨 커브드 팬츠", 1, 3, "남성 블랙 린넨 커브드 팬츠", { colors: ["charcoal"] }),
      p("shoes", "loafers", "black", "페니 로퍼", 2, 4, "남성 블랙 페니 로퍼", { subs: ["sandals"] }),
    ],
  },
  {
    id: "oxford-rawdenim",
    title: "흰 옥스포드 반팔 + 생지 데님",
    mood: "casual",
    tpos: ["casual", "date"],
    temp: [22, 31],
    summary: "흰 옥스포드 반팔 셔츠와 여름용 생지 와이드 데님, 그레이 독일군. 실패 없는 여름 소개팅 캐주얼.",
    tips: ["경량 데님을 골라 덥지 않게", "키높이 독일군이면 비율 보정까지"],
    pieces: [
      p("top", "shirt", "white", "옥스포드 반팔 셔츠", 1, 3, "남성 화이트 옥스포드 반팔 셔츠", { colors: ["skyblue", "ivory"] }),
      p("bottom", "jeans", "indigo", "섬머 와이드 데님", 2, 2, "남성 섬머 생지 와이드 데님", { colors: ["denim"] }),
      p("shoes", "sneakers", "grey", "독일군 스니커즈", 2, 2, "남성 그레이 독일군 스니커즈", { colors: ["white"] }),
    ],
  },
  // 2026-12 추가: 예모마일 공용 라인에서 취향(무지·세미오버)에 맞는 조합만
  {
    id: "white-ls-washed-black",
    title: "흰 긴팔 티 + 워싱 블랙 데님",
    mood: "minimal",
    tpos: ["casual"],
    temp: [14, 22],
    summary: "흰 무지 긴팔 티 한 장에 워싱 블랙 와이드 데님, 블랙 스니커즈. 가장 단순한 간절기 주말룩.",
    tips: ["티는 세미오버 정도로, 어깨가 너무 내려가지 않게", "데님 밑단은 신발 위에 한 번 접히는 길이"],
    pieces: [
      p("top", "longsleeve", "white", "무지 긴팔 티", 2, 2, "남성 화이트 무지 긴팔 티셔츠", { subs: ["tshirt"], colors: ["ivory"] }),
      p("bottom", "jeans", "black", "워싱 블랙 와이드 데님", 2, 2, "남성 워싱 블랙 와이드 데님", { colors: ["charcoal"] }),
      p("shoes", "sneakers", "black", "블랙 스니커즈", 2, 2, "남성 블랙 레더 스니커즈", { colors: ["white"] }),
    ],
  },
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
      if (used.has(it.id)) continue;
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
