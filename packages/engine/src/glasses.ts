import type { FaceShape } from "./groom";
import type { Profile } from "./types";

/** 안경테: 얼굴형으로 모양, 퍼스널 컬러로 색 */

export type FrameShape = "round" | "boston" | "wellington" | "square" | "browline" | "aviator" | "rimless";

export const FRAME_INFO: Record<FrameShape, { label: string; what: string }> = {
  round: { label: "라운드", what: "동그란 렌즈. 부드럽고 지적인 인상" },
  boston: { label: "보스턴", what: "위는 넓고 아래로 둥글게 좁아지는 모양. 무난한 만능형" },
  wellington: { label: "웰링턴", what: "모서리가 둥근 사각. 위가 조금 넓어 또렷해 보여요" },
  square: { label: "스퀘어", what: "직선이 살아 있는 사각. 단정하고 차가운 인상" },
  browline: { label: "브로우라인", what: "윗테만 두꺼운 하금테. 눈썹 라인을 잡아 줘요" },
  aviator: { label: "보잉", what: "아래로 처진 물방울 모양. 시원하고 캐주얼한 인상" },
  rimless: { label: "무테·반무테", what: "테가 거의 안 보여 얼굴형을 그대로 살려요" },
};

const BY_FACE: Record<FaceShape, { good: FrameShape[]; avoid: FrameShape[]; why: string }> = {
  oval: { good: ["wellington", "boston", "round"], avoid: [], why: "비율이 고르니 대부분 어울려요. 얼굴 폭과 비슷한 너비만 지키세요." },
  round: { good: ["wellington", "square", "browline"], avoid: ["round", "rimless"], why: "직선과 각이 있는 테가 얼굴에 윤곽을 만들어 줘요." },
  long: { good: ["boston", "aviator", "round"], avoid: ["square", "rimless"], why: "세로가 깊은 렌즈가 얼굴 길이를 끊어 줘요. 다리(템플)가 낮게 붙은 테가 좋아요." },
  square: { good: ["round", "boston", "rimless"], avoid: ["square", "browline"], why: "곡선이 턱선의 각을 부드럽게 눌러 줘요." },
  heart: { good: ["aviator", "round", "rimless"], avoid: ["browline", "wellington"], why: "아래쪽이 넓은 테로 좁은 턱과 넓은 이마의 균형을 맞춰요." },
};

export const FRAME_COLORS: Record<NonNullable<Profile["tone"]>, { good: string[]; avoid: string[] }> = {
  spring: { good: ["골드", "라이트 브라운", "투명 베이지"], avoid: ["무광 블랙"] },
  summer: { good: ["실버", "그레이", "투명 클리어"], avoid: ["진한 대모", "누런 골드"] },
  autumn: { good: ["대모(호피)", "브라운", "무광 골드"], avoid: ["쨍한 실버"] },
  winter: { good: ["블랙", "실버", "다크 네이비"], avoid: ["베이지·카키"] },
};

export interface FramePick {
  shape: FrameShape;
  label: string;
  what: string;
  rank: number;
}

export function framePicks(face: FaceShape): { picks: FramePick[]; avoid: FrameShape[]; why: string } {
  const f = BY_FACE[face];
  return {
    picks: f.good.map((shape, rank) => ({ shape, ...FRAME_INFO[shape], rank })),
    avoid: f.avoid,
    why: f.why,
  };
}

export interface FrameProduct {
  id: string;
  brand: string;
  name: string;
  shape: FrameShape;
  color: string;
  material: "아세테이트" | "티타늄" | "메탈" | "TR90";
  price: number;
  /** 렌즈 가로 mm */
  lens: number;
}

/** 예시 안경테 (가상 브랜드) */
export const FRAME_PRODUCTS: FrameProduct[] = [
  { id: "g1", brand: "아이웍스", name: "데일리 웰링턴 01", shape: "wellington", color: "블랙", material: "아세테이트", price: 89000, lens: 50 },
  { id: "g2", brand: "아이웍스", name: "데일리 웰링턴 01", shape: "wellington", color: "대모(호피)", material: "아세테이트", price: 89000, lens: 50 },
  { id: "g3", brand: "클리어뷰", name: "보스턴 라이트", shape: "boston", color: "투명 베이지", material: "TR90", price: 49000, lens: 48 },
  { id: "g4", brand: "클리어뷰", name: "보스턴 라이트", shape: "boston", color: "그레이", material: "TR90", price: 49000, lens: 48 },
  { id: "g5", brand: "라인앤폼", name: "티타늄 라운드", shape: "round", color: "골드", material: "티타늄", price: 159000, lens: 47 },
  { id: "g6", brand: "라인앤폼", name: "티타늄 라운드", shape: "round", color: "실버", material: "티타늄", price: 159000, lens: 47 },
  { id: "g7", brand: "모노옵틱", name: "스퀘어 슬림", shape: "square", color: "블랙", material: "메탈", price: 69000, lens: 52 },
  { id: "g8", brand: "모노옵틱", name: "스퀘어 슬림", shape: "square", color: "다크 네이비", material: "메탈", price: 69000, lens: 52 },
  { id: "g9", brand: "아이웍스", name: "클래식 브로우", shape: "browline", color: "브라운", material: "아세테이트", price: 99000, lens: 51 },
  { id: "g10", brand: "클리어뷰", name: "에어 보잉", shape: "aviator", color: "무광 골드", material: "메탈", price: 59000, lens: 55 },
  { id: "g11", brand: "클리어뷰", name: "에어 보잉", shape: "aviator", color: "실버", material: "메탈", price: 59000, lens: 55 },
  { id: "g12", brand: "라인앤폼", name: "투포인트 무테", shape: "rimless", color: "투명 클리어", material: "티타늄", price: 189000, lens: 50 },
  { id: "g13", brand: "모노옵틱", name: "하프림 라운드", shape: "round", color: "브라운", material: "TR90", price: 45000, lens: 48 },
];

/** 얼굴형·톤에 맞는 예시 안경테. 모양 순위 → 색 맞음 순 */
export function frameProducts(face: FaceShape, tone?: Profile["tone"], limit = 6): (FrameProduct & { toneOk: boolean })[] {
  const order = BY_FACE[face].good;
  const good = tone ? FRAME_COLORS[tone].good : [];
  return FRAME_PRODUCTS.filter((p) => order.includes(p.shape))
    .map((p) => ({ ...p, toneOk: good.includes(p.color) }))
    .sort((a, b) => order.indexOf(a.shape) - order.indexOf(b.shape) || Number(b.toneOk) - Number(a.toneOk) || a.price - b.price)
    .slice(0, limit);
}
