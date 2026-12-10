import { BEAUTY, type BeautyProduct } from "./beauty";
import type { SkinType } from "./groom";
import type { Weather } from "./types";

/** 크림 종류 */
export type CreamKind = "gel" | "hydra" | "barrier" | "calm" | "night" | "eye" | "tone" | "shave" | "after" | "hand";

export interface CreamInfo {
  label: string;
  /** 한 줄: 무엇을 하는 크림인지 */
  what: string;
  texture: string;
  when: string;
  /** 잘 맞는 피부 */
  skins: SkinType[];
  /** 볼 만한 성분 */
  keys: string[];
  how: string;
  /** 얼굴 루틴에 넣는 크림인지 (손·면도용은 아님) */
  face: boolean;
}

export const CREAM_INFO: Record<CreamKind, CreamInfo> = {
  gel: { label: "수분 젤크림", what: "물처럼 가볍게 수분만 채워요", texture: "젤 · 산뜻", when: "아침·저녁, 여름·습한 날", skins: ["oily", "combination"], keys: ["히알루론산", "글리세린", "나이아신아마이드"], how: "500원 동전 크기를 얇게. 번들거리면 양을 줄이세요.", face: true },
  hydra: { label: "수분크림", what: "가장 무난한 기본 보습", texture: "로션~크림 · 중간", when: "아침·저녁, 사계절", skins: ["normal", "combination", "dry"], keys: ["히알루론산", "글리세린", "판테놀"], how: "세안 후 3분 안에 바르면 수분이 덜 날아가요.", face: true },
  barrier: { label: "장벽크림", what: "세라마이드로 무너진 장벽을 메워 건조·당김을 줄여요", texture: "크림~밤 · 꾸덕", when: "저녁, 겨울·건조한 날", skins: ["dry", "sensitive"], keys: ["세라마이드", "콜레스테롤", "판테놀"], how: "볼·입가처럼 당기는 곳에 한 번 더 덧바르세요.", face: true },
  calm: { label: "진정크림", what: "붉은기·면도 자극·트러블을 가라앉혀요", texture: "크림 · 가벼움", when: "면도 후, 피부가 뒤집힌 날", skins: ["sensitive", "combination", "oily"], keys: ["병풀(시카)", "마데카소사이드", "알란토인"], how: "자극 성분(레티놀·각질 제거) 쓰는 기간에 같이 쓰면 좋아요.", face: true },
  night: { label: "나이트·재생크림", what: "자는 동안 탄력·잔주름을 관리해요", texture: "크림 · 진함", when: "저녁 마지막 단계", skins: ["normal", "dry", "combination"], keys: ["레티놀", "펩타이드", "아데노신"], how: "레티놀이 든 건 주 2회부터. 다음 날 아침 선크림은 꼭.", face: true },
  eye: { label: "아이크림", what: "눈가 붓기·다크서클·잔주름용", texture: "크림 · 소량", when: "아침·저녁, 크림 전", skins: ["dry", "normal", "combination", "oily", "sensitive"], keys: ["카페인", "펩타이드", "나이아신아마이드"], how: "쌀알만큼, 힘 약한 약지로 톡톡. 문지르지 마세요.", face: true },
  tone: { label: "톤업크림", what: "칙칙한 피부를 자연스럽게 밝혀요", texture: "크림 · 살짝 커버", when: "아침, 크림 다음", skins: ["normal", "combination", "oily"], keys: ["이산화티타늄", "나이아신아마이드"], how: "목과 경계가 안 생기게 얇게. 하얗게 뜨면 양을 반으로.", face: true },
  shave: { label: "쉐이빙크림", what: "면도날이 부드럽게 지나가게 해 베임·자극을 줄여요", texture: "거품 · 촘촘", when: "면도 직전", skins: ["dry", "normal", "combination", "oily", "sensitive"], keys: ["알로에", "글리세린"], how: "따뜻한 물로 수염을 1분 불린 뒤 바르고, 결 방향으로.", face: false },
  after: { label: "애프터쉐이브 밤", what: "면도 직후 화끈거림을 진정시켜요", texture: "묽은 밤", when: "면도 직후", skins: ["sensitive", "normal", "dry"], keys: ["판테놀", "알란토인"], how: "알코올 든 스킨 대신 무알코올 밤이 덜 따가워요.", face: false },
  hand: { label: "핸드크림", what: "손 건조·갈라짐을 막아요", texture: "크림", when: "손 씻은 뒤, 겨울", skins: ["dry", "normal", "combination", "oily", "sensitive"], keys: ["시어버터", "글리세린", "우레아"], how: "자기 전 듬뿍 바르고 자면 다음 날 확실히 달라요.", face: false },
};

export const CREAM_KINDS = Object.keys(CREAM_INFO) as CreamKind[];

export function creamProducts(kind: CreamKind): BeautyProduct[] {
  return BEAUTY.filter((p) => p.cream === kind);
}

export interface CreamPick {
  kind: CreamKind;
  why: string;
}

/** 내 피부와 오늘 날씨로 얼굴 크림 2~3가지 추천 (첫 번째가 메인) */
export function creamPicks(skin: SkinType, weather?: Weather, opts: { shaves?: boolean } = {}): CreamPick[] {
  const t = weather ? (weather.tMin + weather.tMax) / 2 : 12;
  const hum = weather?.humidity;
  const hot = t >= 22 || (hum !== undefined && hum >= 75 && t >= 15);
  const cold = t <= 6 || (hum !== undefined && hum <= 40);
  const main: CreamKind =
    skin === "sensitive" ? (cold ? "barrier" : "calm") : skin === "dry" ? (hot ? "hydra" : "barrier") : skin === "oily" ? (cold ? "hydra" : "gel") : hot ? "gel" : cold ? "barrier" : "hydra";
  const why =
    main === "gel" ? "번들거림 없이 수분만" : main === "barrier" ? (cold ? "춥고 건조해서 장벽부터" : "건성이라 장벽부터") : main === "calm" ? "민감 피부라 진정 위주" : "무난한 기본 보습";
  const out: CreamPick[] = [{ kind: main, why: `${why}${weather ? ` · 오늘 ${Math.round(t)}°${hum !== undefined ? `·습도 ${hum}%` : ""}` : ""}` }];
  out.push({ kind: "eye", why: "아침 붓기·다크서클엔 한 가지만 더한다면" });
  if (opts.shaves) out.push({ kind: "after", why: "면도하는 날 화끈거림 줄이기" });
  if (cold) out.push({ kind: "hand", why: "건조한 날 손 갈라짐 막기" });
  return out.slice(0, 3);
}
