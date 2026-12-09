import { COLORS, type Category, type ColorKey } from "@mycodi/engine";

const LONG_OUTER = new Set(["coat", "trench", "padding-long"]);

/** 사진이 없는 아이템을 종류와 색으로 그린 아이콘 */
export function Garment({ category, sub, colors, className }: { category: Category; sub: string; colors: ColorKey[]; className?: string }) {
  const c = COLORS[colors[0] ?? "grey"].hex;
  const c2 = colors[1] ? COLORS[colors[1]].hex : c;
  const edge = `color-mix(in srgb, ${c} 70%, #000)`;
  const common = { fill: c, stroke: edge, strokeWidth: 1.5, strokeLinejoin: "round" as const };
  let shape: React.ReactNode;
  if (category === "outer") {
    const long = LONG_OUTER.has(sub);
    const bottom = long ? 56 : 46;
    shape = (
      <>
        <path d={`M20 8h20l10 9-5 7-4-3v${bottom - 21}H19V21l-4 3-5-7z`} {...common} />
        <path d={`M30 10v${bottom - 10}`} stroke={edge} strokeWidth="1.5" />
        {sub === "padding" && [18, 28, 38].map((y) => <path key={y} d={`M19 ${y}h22`} stroke={edge} strokeWidth="1.2" />)}
        {(sub === "coat" || sub === "trench" || sub === "blazer") && <path d="M24 8l6 12 6-12" fill={edge} opacity=".35" />}
        {sub === "cardigan" && [22, 30, 38].map((y) => <circle key={y} cx="32" cy={y} r="1.2" fill={edge} />)}
      </>
    );
  } else if (category === "top") {
    const short = sub === "tshirt" || sub === "polo";
    shape = (
      <>
        <path d={short ? "M20 12h20l10 8-5 6-5-3v27H20V23l-5 3-5-6z" : "M20 12h20l11 11-5 5-6-4v26H20V24l-6 4-5-5z"} {...common} />
        {sub === "shirt" ? <path d="M25 12l5 6 5-6M30 18v32" stroke={edge} strokeWidth="1.3" fill="none" /> : <path d="M25 12q5 5 10 0" fill="none" stroke={edge} strokeWidth="1.5" />}
        {(sub === "knit" || sub === "sweatshirt") && <path d="M20 47h20" stroke={edge} strokeWidth="3" />}
        {sub === "hoodie" && <path d="M24 12q6-8 12 0" fill={c} stroke={edge} strokeWidth="1.5" />}
      </>
    );
  } else if (category === "bottom") {
    const short = sub === "shorts";
    shape = (
      <>
        <path d={short ? "M19 10h22l3 26h-11l-3-14-3 14H16z" : "M20 6h20l4 48H33l-3-32-3 32H16z"} {...common} />
        <path d="M20 11h20" stroke={edge} strokeWidth="1.5" />
        {sub === "jeans" && <path d="M22 11q2 6 7 6M38 11q-2 6-7 6" fill="none" stroke={c2 === c ? "#c9a24a" : c2} strokeWidth="1" />}
      </>
    );
  } else {
    const boot = sub === "boots";
    shape = (
      <>
        <path d={boot ? "M14 20h14v14l14 4c6 1 8 4 8 8v4H12V22z" : "M8 38c4-10 14-12 20-8l14 3c7 1 11 5 11 10v3H8z"} {...common} />
        <path d={boot ? "M12 48h38" : "M8 44h45"} stroke={edge} strokeWidth="3" />
      </>
    );
  }
  return (
    <svg viewBox="0 0 60 60" className={className} aria-hidden>
      {shape}
    </svg>
  );
}
