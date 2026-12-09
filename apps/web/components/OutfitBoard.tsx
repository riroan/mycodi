import type { Category, ColorKey, Item } from "@mycodi/engine";
import { Garment } from "./Garment";

export interface BoardPiece {
  key: string;
  category: Category;
  sub: string;
  colors: ColorKey[];
  image?: string;
  name: string;
  /** 옷장에 없는 조각 */
  missing?: boolean;
}

export function itemToPiece(i: Item): BoardPiece {
  return { key: i.id, category: i.category, sub: i.sub, colors: i.colors, image: i.image, name: i.name };
}

function Tile({ p, className = "" }: { p: BoardPiece; className?: string }) {
  return (
    <div className={`relative min-h-0 overflow-hidden rounded-2xl ${p.missing ? "border border-dashed border-line bg-transparent" : "bg-panel"} ${className}`}>
      {p.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.image} alt={p.name} className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <Garment category={p.category} sub={p.sub} colors={p.colors} className={`absolute inset-0 h-full w-full p-[12%] ${p.missing ? "opacity-35" : ""}`} />
      )}
      {p.missing && <span className="absolute left-2 top-2 rounded-full bg-bg px-2 py-0.5 text-[10px] font-semibold text-mute">없음</span>}
    </div>
  );
}

/**
 * 룩북처럼 아우터·상의·하의·신발을 한 판에 배치한다.
 * 아우터가 있으면 왼쪽 크게, 하의는 오른쪽 세로로 길게.
 */
export function OutfitBoard({ pieces, className = "" }: { pieces: BoardPiece[]; className?: string }) {
  const by = (c: Category) => pieces.find((p) => p.category === c);
  const outer = by("outer");
  const top = by("top");
  const bottom = by("bottom");
  const shoes = by("shoes");
  const aspect = /\baspect-/.test(className) ? "" : "aspect-[4/3]";
  if (outer) {
    return (
      <div className={`grid ${aspect} grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_minmax(0,0.85fr)] grid-rows-[minmax(0,1.25fr)_minmax(0,0.75fr)] gap-1.5 ${className}`}>
        <Tile p={outer} className="row-span-2" />
        {top ? <Tile p={top} /> : <div />}
        {bottom ? <Tile p={bottom} className="row-span-2" /> : <div className="row-span-2" />}
        {shoes ? <Tile p={shoes} /> : <div />}
      </div>
    );
  }
  return (
    <div className={`grid ${aspect} grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] grid-rows-[minmax(0,1.25fr)_minmax(0,0.75fr)] gap-1.5 ${className}`}>
      {top ? <Tile p={top} /> : <div />}
      {bottom ? <Tile p={bottom} className="row-span-2" /> : <div className="row-span-2" />}
      {shoes ? <Tile p={shoes} /> : <div />}
    </div>
  );
}
