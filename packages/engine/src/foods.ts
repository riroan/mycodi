/**
 * 음식 영양 정보 찾기. 식약처 식품영양성분 DB API가 없어 흔한 음식 대략값으로 만든 예시 DB다.
 * 1회 제공량 기준, 숫자는 반올림한 대략값.
 */
export interface FoodInfo {
  name: string;
  /** 1회 제공량 */
  unit: string;
  kcal: number;
  protein: number;
  carb: number;
  fat: number;
  /** 찾을 때 함께 걸리는 말 */
  alias?: string[];
}

const f = (name: string, unit: string, kcal: number, protein: number, carb: number, fat: number, alias?: string[]): FoodInfo => ({ name, unit, kcal, protein, carb, fat, alias });

export const FOOD_DB: FoodInfo[] = [
  // 단백질
  f("닭가슴살", "100g", 110, 25, 0, 1, ["닭"]),
  f("훈제 닭가슴살", "1팩(100g)", 120, 22, 2, 2, ["닭"]),
  f("닭가슴살 소시지", "1개(70g)", 100, 12, 4, 4, ["닭"]),
  f("계란", "1개", 75, 6, 1, 5, ["달걀"]),
  f("삶은 계란 흰자", "1개", 17, 4, 0, 0, ["달걀", "흰자"]),
  f("소고기 우둔", "100g", 150, 26, 0, 5, ["소"]),
  f("소고기 등심", "100g", 250, 22, 0, 18, ["소", "스테이크"]),
  f("돼지 안심", "100g", 140, 24, 0, 4, ["돼지"]),
  f("삼겹살", "100g", 330, 17, 0, 29, ["돼지"]),
  f("연어", "100g", 200, 20, 0, 13, ["생선"]),
  f("고등어구이", "1토막(100g)", 230, 21, 0, 16, ["생선"]),
  f("참치캔", "1캔(100g)", 140, 16, 1, 8, ["참치"]),
  f("새우", "100g", 100, 20, 1, 1),
  f("두부", "반 모(150g)", 120, 13, 3, 7),
  f("그릭요거트", "1컵(100g)", 100, 10, 5, 4, ["요거트"]),
  f("우유", "200ml", 130, 6, 10, 7),
  f("저지방 우유", "200ml", 90, 7, 10, 2, ["우유"]),
  f("두유", "190ml", 110, 7, 9, 5),
  f("프로틴 쉐이크", "1스쿱", 120, 24, 3, 2, ["단백질", "보충제"]),
  f("프로틴 바", "1개", 200, 20, 20, 7, ["단백질"]),
  f("치즈", "1장", 60, 4, 0, 5),
  f("코티지 치즈", "100g", 100, 11, 3, 4, ["치즈"]),
  f("땅콩버터", "1큰술", 95, 4, 3, 8),
  f("아몬드", "한 줌(25g)", 150, 5, 5, 13, ["견과"]),
  f("병아리콩", "100g", 160, 9, 27, 3, ["콩"]),
  // 한 끼
  f("제육볶음 정식", "1인분", 750, 32, 95, 25, ["제육"]),
  f("김치찌개 백반", "1인분", 650, 25, 90, 20, ["김치찌개"]),
  f("된장찌개 백반", "1인분", 600, 24, 90, 15, ["된장"]),
  f("순댓국", "1그릇", 650, 30, 60, 30),
  f("뼈해장국", "1그릇", 700, 40, 50, 35, ["해장국"]),
  f("설렁탕", "1그릇", 550, 35, 65, 15),
  f("닭갈비", "1인분", 600, 40, 40, 28),
  f("불고기 덮밥", "1그릇", 700, 30, 100, 18, ["불고기"]),
  f("비빔밥", "1그릇", 600, 18, 95, 15),
  f("김밥", "1줄", 450, 12, 70, 12),
  f("참치김밥", "1줄", 520, 18, 70, 18, ["김밥"]),
  f("라면", "1개", 500, 10, 75, 17),
  f("짜장면", "1그릇", 800, 20, 130, 20),
  f("짬뽕", "1그릇", 700, 30, 100, 18),
  f("돈가스", "1인분", 900, 35, 80, 45),
  f("치킨", "반 마리", 1100, 70, 40, 70, ["후라이드"]),
  f("피자", "2조각", 600, 24, 70, 24),
  f("햄버거", "1개", 550, 25, 45, 28, ["버거"]),
  f("샐러드 (닭가슴살)", "1그릇", 300, 28, 15, 13, ["샐러드", "닭"]),
  f("포케", "1그릇", 550, 30, 65, 18, ["연어"]),
  f("편의점 도시락", "1개", 750, 25, 105, 25, ["도시락"]),
  f("고구마", "1개(150g)", 190, 2, 45, 0),
  f("바나나", "1개", 95, 1, 25, 0),
  f("현미밥", "1공기", 300, 6, 65, 2, ["밥"]),
  f("흰쌀밥", "1공기", 310, 5, 68, 1, ["밥"]),
  f("오트밀", "40g", 150, 5, 27, 3, ["귀리"]),
  f("식빵", "2장", 230, 8, 42, 4, ["빵"]),
  f("베이글", "1개", 270, 10, 53, 2, ["빵"]),
];

/** 이름(과 별칭)에 낱말이 모두 들어 있으면. 단백질 비율 높은 순 */
export function searchFoods(q: string, limit = 6): FoodInfo[] {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const hay = (x: FoodInfo) => (x.name + " " + (x.alias ?? []).join(" ")).replace(/\s+/g, "").toLowerCase();
  const name = (x: FoodInfo) => x.name.replace(/\s+/g, "").toLowerCase();
  return FOOD_DB.filter((x) => words.every((w) => hay(x).includes(w)))
    .sort((a, b) => Number(words.every((w) => name(b).startsWith(w))) - Number(words.every((w) => name(a).startsWith(w))) || b.protein / b.kcal - a.protein / a.kcal)
    .slice(0, limit);
}

/** 남은 단백질을 채울 간단한 조합 (간식 수준인 50g까지만, 두 가지까지) */
export function proteinFill(left: number, pool: { name: string; g: number; unit: string }[]): { name: string; unit: string; g: number; n: number }[] {
  if (left <= 0 || left > 50) return [];
  const sorted = [...pool].sort((a, b) => b.g - a.g);
  // 한 가지로 채울 수 있으면 가장 작은 것
  const one = [...sorted].reverse().find((x) => x.g >= left);
  if (one) return [{ ...one, n: 1 }];
  const big = sorted[0]!;
  const n = Math.min(2, Math.floor(left / big.g));
  const rest = left - n * big.g;
  const out = [{ ...big, n }];
  if (rest > 0) {
    const second = [...sorted].reverse().find((x) => x.g >= rest && x.name !== big.name) ?? sorted.find((x) => x.name !== big.name);
    if (second) out.push({ ...second, n: Math.max(1, Math.ceil(rest / second.g)) });
  }
  return out;
}
