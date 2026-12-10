import { useId } from "react";
import { COLORS, type Category, type ColorKey } from "@mycodi/engine";

function luminance(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255);
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

/**
 * 사진이 없는 아이템을 종류와 색으로 그린 플랫 일러스트.
 * 왼쪽 위에서 빛이 오는 그라데이션 + 오른쪽 그림자 면 + 디테일 선.
 */
export function Garment({ category, sub, colors, className }: { category: Category; sub: string; colors: ColorKey[]; className?: string }) {
  const uid = useId().replace(/:/g, "");
  const base = COLORS[colors[0] ?? "grey"].hex;
  const second = colors[1] ? COLORS[colors[1]].hex : undefined;
  const light = `color-mix(in srgb, ${base} 82%, #fff)`;
  const dark = `color-mix(in srgb, ${base} 72%, #000)`;
  // 검정·차콜처럼 어두운 옷은 더 어두운 선이 안 보이므로 밝은 쪽으로 외곽선을 그린다.
  const lum = luminance(base);
  // 어두운 배경(다크 모드)에서는 남색·갈색 같은 진한 색도 밝은 테두리로 띄운다
  const lightLine = `color-mix(in srgb, ${base} 55%, #9a9aa0)`;
  const darkLine = `color-mix(in srgb, ${base} 55%, #000)`;
  const line = lum < 0.12 ? lightLine : lum < 0.35 ? `light-dark(${darkLine}, color-mix(in srgb, ${base} 40%, #b4b4bc))` : darkLine;
  const fill = `url(#g${uid})`;
  const body = { fill, stroke: line, strokeWidth: 1.1, strokeLinejoin: "round" as const };
  const detail = { fill: "none", stroke: line, strokeWidth: 1, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

  let art: React.ReactNode;
  // 오른쪽 절반 그림자: 실루엣 안으로 잘라 바깥으로 삐져나오지 않게
  const shade = (d: string) => (
    <>
      <clipPath id={`c${uid}`}>
        <path d={d} />
      </clipPath>
      <rect x="30.5" y="0" width="30" height="60" fill="#000" opacity=".08" clipPath={`url(#c${uid})`} />
    </>
  );

  if (category === "outer") {
    const long = sub === "coat" || sub === "trench";
    const hem = long ? 55 : sub === "padding" || sub === "blouson" ? 45 : 49;
    const outline = `M23 7h14l8 4c2 1 3 3 3.4 5L51 ${hem - 9}h-6l-3-20V${hem}H18V${hem - 29}l-3 20H9l2.6-29c.4-2 1.4-4 3.4-5z`;
    art = (
      <>
        <path d={outline} {...body} />
        {shade(outline)}
        {(sub === "coat" || sub === "trench" || sub === "blazer" || sub === "jacket") && (
          <>
            <path d="M23 7l7 17 7-17" fill={dark} opacity=".55" />
            <path d="M23 7l7 17 7-17" {...detail} />
            <path d={`M30 24V${hem}`} {...detail} />
            {[30, 37].map((y) => (
              <circle key={y} cx="32.5" cy={y} r="1.1" fill={line} />
            ))}
            <path d={`M21 ${hem - 12}h6M33 ${hem - 12}h6`} {...detail} opacity=".7" />
          </>
        )}
        {sub === "trench" && <path d={`M18 ${hem - 22}h24`} stroke={dark} strokeWidth="2.4" />}
        {sub === "padding" && (
          <>
            {[17, 24, 31, 38].map((y) => (
              <path key={y} d={`M18 ${y}h24M12 ${y + 2}l3 -.5M45 ${y + 1.5}l3 .5`} {...detail} opacity=".75" />
            ))}
            <path d="M23 7q7 5 14 0v-2H23z" fill={dark} />
            <path d={`M30 9V${hem}`} {...detail} />
          </>
        )}
        {sub === "blouson" && (
          <>
            <path d={`M18 ${hem - 3}h24`} stroke={dark} strokeWidth="3" />
            <path d="M24 7q6 4 12 0" fill="none" stroke={dark} strokeWidth="2.5" />
            <path d={`M30 10V${hem}`} {...detail} />
            <path d="M20 22h6" {...detail} />
          </>
        )}
        {(sub === "cardigan" || sub === "fleece") && (
          <>
            <path d="M24 7l6 15 6-15" fill="#000" opacity=".12" />
            <path d={`M30 22V${hem}`} {...detail} />
            {[26, 32, 38, 44].filter((y) => y < hem - 2).map((y) => (
              <circle key={y} cx="31.6" cy={y} r="1" fill={line} />
            ))}
            <path d={`M18 ${hem - 2.5}h24`} stroke={dark} strokeWidth="2" opacity=".7" />
          </>
        )}
      </>
    );
  } else if (category === "top") {
    const short = sub === "tshirt" || sub === "polo";
    const outline = short
      ? "M23 10h14l10 5 4 9-6 3-4-5v28H19V22l-4 5-6-3 4-9z"
      : "M23 10h14l9 4c2 1 3 3 3.3 5L52 47h-6l-4-22v25H18V25l-4 22H8l2.7-28c.3-2 1.3-4 3.3-5z";
    art = (
      <>
        <path d={outline} {...body} />
        {shade(outline)}
        {sub === "shirt" || sub === "polo" ? (
          <>
            <path d="M24 9l6 7 6-7-1-2h-10z" fill={light} stroke={line} strokeWidth="1" strokeLinejoin="round" />
            <path d={`M30 16V${sub === "polo" ? 24 : 50}`} {...detail} />
            {(sub === "polo" ? [19, 22] : [21, 28, 35, 42]).map((y) => (
              <circle key={y} cx="31.4" cy={y} r=".9" fill={line} />
            ))}
            {sub === "shirt" && <path d="M21 22h5v4h-5z" {...detail} opacity=".6" />}
          </>
        ) : sub === "hoodie" ? (
          <>
            <path d="M22 10q8-9 16 0q-3 7-8 7t-8-7z" fill={dark} stroke={line} strokeWidth="1" />
            <path d="M28 17v6M32 17v6" {...detail} />
            <path d="M22 38h16v8H22z" {...detail} opacity=".7" />
          </>
        ) : (
          <path d="M24.5 10q5.5 5 11 0" fill="none" stroke={line} strokeWidth="1.6" />
        )}
        {(sub === "knit" || sub === "sweatshirt" || sub === "hoodie") && (
          <>
            <path d="M18 47h24" stroke={dark} strokeWidth="3" />
            {!short && <path d="M8.5 45h5.5M46 45h5.5" stroke={dark} strokeWidth="2.4" />}
          </>
        )}
        {sub === "knit" &&
          [24, 32, 40].map((x) => <path key={x} d={`M${x} 18v26`} stroke="#000" strokeOpacity=".07" strokeWidth="2.4" />)}
        {second && <path d={short ? "M19 30h22v4H19z" : "M18 30h24v4H18z"} fill={COLORS[colors[1]!].hex} opacity=".9" />}
      </>
    );
  } else if (category === "bottom") {
    const shorts = sub === "shorts";
    const wide = sub === "slacks" || sub === "cargo";
    const outline = shorts
      ? "M18 9h24l3 26H33l-3-14-3 14H15z"
      : wide
        ? "M19 5h22l4 50H33.5L30 19l-3.5 36H15z"
        : "M20 5h20l3 50H33L30 19l-3 36H17z";
    art = (
      <>
        <path d={outline} {...body} />
        {shade(outline)}
        <path d={shorts ? "M18 13h24" : "M19.6 9.5h20.8"} {...detail} />
        <path d="M30 9.5V19" {...detail} />
        {sub === "jeans" && (
          <>
            <path d="M22 10q1.5 6 6.5 6.5M38 10q-1.5 6-6.5 6.5" fill="none" stroke="#c9a24a" strokeWidth=".9" />
            <path d="M18.5 53h13M33.5 53h8.5" stroke="#c9a24a" strokeWidth=".8" opacity=".8" />
          </>
        )}
        {(sub === "slacks" || sub === "chino") && <path d="M24 20v34M36 20v34" stroke="#000" strokeOpacity=".1" strokeWidth=".9" />}
        {sub === "cargo" && <path d="M16.5 30h7v9h-7zM36.5 30h7v9h-7z" {...detail} />}
        {sub === "jogger" && <path d="M17.5 51.5h9.5M33.3 51.5h9.5" stroke={dark} strokeWidth="3" />}
      </>
    );
  } else {
    const boot = sub === "boots";
    const sole = sub === "derby" || sub === "loafers" ? dark : "#f4f3ef";
    art = boot ? (
      <>
        <path d="M17 14h13v19l14 5c5 1.6 7 4 7 8v2H14l1-32z" {...body} />
        <path d="M14 48h37v4H14z" fill={dark} />
        <path d="M30 18v14M22 20h6M22 25h6M22 30h6" {...detail} />
      </>
    ) : (
      <>
        <path d="M7 40c1-6 4-10 10-11l10-1c3 0 5 2 8 3l9 3c6 1.5 9 4 9 8v2H7z" {...body} />
        <path d="M20 29c2 4 7 6 14 6" fill="none" stroke="#000" strokeOpacity=".12" strokeWidth="5" />
        <path d="M6 42h48v3.5c0 1.5-1 2.5-2.5 2.5h-43C7 48 6 47 6 45.5z" fill={sole} stroke={line} strokeWidth="1" />
        {sub === "sneakers" || sub === "running" ? (
          <>
            {[24, 28, 32].map((x) => (
              <path key={x} d={`M${x} 30.5l2.5 2`} stroke={line} strokeWidth="1.2" strokeLinecap="round" />
            ))}
            {sub === "running" && <path d="M26 39c6-1 12-4 18-4" fill="none" stroke="var(--ac)" strokeWidth="2.2" strokeLinecap="round" />}
          </>
        ) : sub === "loafers" ? (
          <path d="M22 31.5c4 2 9 2.5 14 2.2" fill="none" stroke={line} strokeWidth="2" />
        ) : sub === "derby" ? (
          <>
            <path d="M21 30c3 4 8 5 13 4.5" {...detail} />
            <path d="M25 31l2 1.6M28.5 32l1.6 1.4" stroke={line} strokeWidth="1" />
          </>
        ) : (
          <path d="M18 34h20" {...detail} />
        )}
      </>
    );
  }

  return (
    <svg viewBox="0 0 60 60" className={className} aria-hidden>
      <defs>
        <linearGradient id={`g${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="1" stopColor={base} />
        </linearGradient>
      </defs>
      <ellipse cx="30" cy="57.5" rx="17" ry="1.6" fill="#000" opacity=".07" />
      {art}
    </svg>
  );
}
