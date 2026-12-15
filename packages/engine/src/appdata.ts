import { BEAUTY, type BeautyProduct } from "./beauty";
import { CATALOG, type CatalogProduct } from "./catalog";
import { LOOKS, type Look } from "./looks";

/**
 * 코드 밖(JSON)에서 관리하는 실제 데이터: 직접 모은 룩·올리브영·무신사 상품.
 * 코드에 든 기본 목록 뒤에 붙인다. 다시 부르면 이전에 붙인 것을 갈아 끼운다.
 * 룩은 기본 룩과 id가 같으면 그 자리를 갈아 끼운다(기본 룩에 실제 상품을 붙일 때).
 */
export interface AppData {
  looks?: unknown;
  beauty?: unknown;
  catalog?: unknown;
}

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null;
const str = (o: Record<string, unknown>, ...ks: string[]) => ks.every((k) => typeof o[k] === "string");
const num = (o: Record<string, unknown>, ...ks: string[]) => ks.every((k) => typeof o[k] === "number");

const validLook = (x: unknown): x is Look =>
  isObj(x) && str(x, "id", "title", "mood", "summary") && Array.isArray(x.tpos) && Array.isArray(x.temp) && Array.isArray(x.tips) && Array.isArray(x.pieces) && x.pieces.length > 0;
const validBeauty = (x: unknown): x is BeautyProduct =>
  isObj(x) && str(x, "id", "brand", "name", "detail", "shape", "tint") && num(x, "price", "rating", "reviews") && Array.isArray(x.actives) && Array.isArray(x.skins);
const validProduct = (x: unknown): x is CatalogProduct =>
  isObj(x) && str(x, "id", "brand", "name", "category", "sub", "detail") && num(x, "price", "warmth", "formality", "rating", "reviews") && Array.isArray(x.colors) && x.colors.length > 0;

/** 데이터 파일의 링크·사진은 https 주소만 받는다 (javascript: 같은 주소가 화면 링크로 들어가지 않게) */
const httpsOnly = (u: unknown) => {
  if (typeof u !== "string") return false;
  try {
    return new URL(u).protocol === "https:";
  } catch {
    return false;
  }
};
function safeLinks<T>(x: T): T {
  const o = { ...(x as Record<string, unknown>) };
  for (const k of ["url", "image"]) if (k in o && !httpsOnly(o[k])) delete o[k];
  if (Array.isArray(o.pieces)) o.pieces = o.pieces.map((p) => (isObj(p) ? safeLinks(p) : p));
  return o as T;
}

function graft<T extends { id: string }>(arr: T[], baseLen: number, extra: unknown, valid: (x: unknown) => x is T): number {
  const seen = new Set(arr.slice(0, baseLen).map((x) => x.id));
  const add = (Array.isArray(extra) ? extra : []).filter((x): x is T => valid(x) && !seen.has(x.id) && !!seen.add(x.id)).map(safeLinks);
  arr.splice(baseLen, arr.length - baseLen, ...add);
  return add.length;
}

const BASE = { looks: LOOKS.length, beauty: BEAUTY.length, catalog: CATALOG.length };
const BASE_LOOKS = LOOKS.slice();
const BASE_LOOK_IDS = new Set(BASE_LOOKS.map((l) => l.id));

function loadLooks(extra: unknown): number {
  const list = (Array.isArray(extra) ? extra : []).filter(validLook).map(safeLinks);
  const over = new Map(list.filter((l) => BASE_LOOK_IDS.has(l.id)).map((l) => [l.id, l]));
  LOOKS.splice(0, LOOKS.length, ...BASE_LOOKS.map((l) => over.get(l.id) ?? l));
  return over.size + graft(LOOKS, BASE.looks, list.filter((l) => !BASE_LOOK_IDS.has(l.id)), validLook);
}

export function loadAppData(d: AppData): { looks: number; beauty: number; catalog: number } {
  return {
    looks: loadLooks(d.looks),
    beauty: graft(BEAUTY, BASE.beauty, d.beauty, validBeauty),
    catalog: graft(CATALOG, BASE.catalog, d.catalog, validProduct),
  };
}
