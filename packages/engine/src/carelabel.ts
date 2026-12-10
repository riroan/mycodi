/** 세탁 라벨 기호 해독 */

export type CareGroup = "wash" | "bleach" | "dry" | "iron" | "pro";

export const CARE_GROUP: Record<CareGroup, string> = { wash: "물세탁", bleach: "표백", dry: "건조", iron: "다림질", pro: "드라이클리닝" };

export interface CareSymbol {
  key: string;
  group: CareGroup;
  /** 짧은 이름 */
  label: string;
  /** 실제로 하라는 것 */
  means: string;
  /** 그리기용 */
  draw: { temp?: string; dots?: number; bars?: number; x?: boolean; hand?: boolean; letter?: string; variant?: string };
}

export const CARE_SYMBOLS: CareSymbol[] = [
  { key: "w30", group: "wash", label: "30도", means: "세탁기 30도 이하", draw: { temp: "30" } },
  { key: "w30g", group: "wash", label: "30도 약하게", means: "세탁기 30도 이하, 울·섬세 코스", draw: { temp: "30", bars: 1 } },
  { key: "w30vg", group: "wash", label: "30도 아주 약하게", means: "30도 이하 울 코스, 탈수는 짧게", draw: { temp: "30", bars: 2 } },
  { key: "w40", group: "wash", label: "40도", means: "세탁기 40도 이하, 일반 코스", draw: { temp: "40" } },
  { key: "w60", group: "wash", label: "60도", means: "60도까지 괜찮아요. 수건·속옷 삶듯이", draw: { temp: "60" } },
  { key: "whand", group: "wash", label: "손세탁", means: "미지근한 물에 중성세제, 비비지 말고 눌러 빨기", draw: { hand: true } },
  { key: "wno", group: "wash", label: "물세탁 금지", means: "물에 닿으면 줄거나 변형. 드라이클리닝으로", draw: { x: true } },
  { key: "bany", group: "bleach", label: "표백 가능", means: "염소·산소계 표백제 다 괜찮아요", draw: {} },
  { key: "bnon", group: "bleach", label: "산소계만", means: "산소계(과탄산) 표백제만. 락스 금지", draw: { variant: "lines" } },
  { key: "bno", group: "bleach", label: "표백 금지", means: "표백제 쓰지 마세요", draw: { x: true } },
  { key: "dt1", group: "dry", label: "건조기 저온", means: "건조기 저온(섬세) 코스만", draw: { variant: "tumble", dots: 1 } },
  { key: "dt2", group: "dry", label: "건조기 보통", means: "건조기 일반 코스 OK", draw: { variant: "tumble", dots: 2 } },
  { key: "dtno", group: "dry", label: "건조기 금지", means: "건조기에 넣으면 줄어요", draw: { variant: "tumble", x: true } },
  { key: "dline", group: "dry", label: "걸어서", means: "옷걸이에 걸어 말리기", draw: { variant: "line" } },
  { key: "dflat", group: "dry", label: "뉘어서", means: "평평하게 펼쳐 말리기. 걸면 늘어나요 (니트)", draw: { variant: "flat" } },
  { key: "dshade", group: "dry", label: "그늘에", means: "직사광선 피해서 그늘에. 색이 바래요", draw: { variant: "shade" } },
  { key: "i1", group: "iron", label: "다림질 저온", means: "110도 이하 (나일론·울·실크). 천 덧대기", draw: { dots: 1 } },
  { key: "i2", group: "iron", label: "다림질 중온", means: "150도 이하 (폴리·울)", draw: { dots: 2 } },
  { key: "i3", group: "iron", label: "다림질 고온", means: "200도 이하 (면·린넨)", draw: { dots: 3 } },
  { key: "ino", group: "iron", label: "다림질 금지", means: "스팀도 조심. 주름은 욕실 김으로", draw: { x: true } },
  { key: "pp", group: "pro", label: "드라이 P", means: "일반 드라이클리닝 가능", draw: { letter: "P" } },
  { key: "pf", group: "pro", label: "드라이 F", means: "석유계 용제만 (섬세한 드라이)", draw: { letter: "F" } },
  { key: "pw", group: "pro", label: "웻클리닝 W", means: "세탁소 물세탁(웻클리닝) 가능", draw: { letter: "W" } },
  { key: "pno", group: "pro", label: "드라이 금지", means: "드라이클리닝 맡기지 마세요", draw: { x: true } },
];

export const careSymbol = (key: string) => CARE_SYMBOLS.find((s) => s.key === key);

/** 고른 기호로 한 줄 세탁 방법 만들기 */
export function carePlan(keys: string[]): { lines: string[]; course: string; warn: string[] } {
  const sel = keys.map(careSymbol).filter((s): s is CareSymbol => !!s);
  const by = (g: CareGroup) => sel.filter((s) => s.group === g);
  const wash = by("wash")[0];
  const lines = sel.map((s) => `${CARE_GROUP[s.group]}: ${s.means}`);
  const course = !wash
    ? "라벨에 물세탁 기호가 없으면 손세탁이 가장 안전해요"
    : wash.key === "wno"
      ? "세탁소에 맡기기"
      : wash.key === "whand"
        ? "손세탁 (세탁기라면 울·손세탁 코스 + 세탁망)"
        : wash.draw.bars
          ? `세탁기 울·섬세 코스, ${wash.draw.temp}도, 세탁망`
          : `세탁기 일반 코스, ${wash.draw.temp}도 이하`;
  const warn: string[] = [];
  if (sel.some((s) => s.key === "dtno") || sel.some((s) => s.key === "dflat")) warn.push("건조기 금지");
  if (sel.some((s) => s.key === "bno")) warn.push("표백제 금지");
  if (sel.some((s) => s.key === "bnon")) warn.push("락스 금지");
  if (sel.some((s) => s.key === "ino")) warn.push("다림질 금지");
  return { lines, course, warn };
}
